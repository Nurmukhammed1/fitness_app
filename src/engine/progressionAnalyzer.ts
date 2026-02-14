/**
 * Progression Analyzer — Rule-Based Engine
 *
 * Analyzes trailing workout data to classify the user into one of three
 * progression states: Progression, Plateau, or Disruption.
 *
 * ZERO ML. All logic is deterministic heuristics and simple math.
 */

import {
  ProgressionState,
  ProgressionAnalysis,
  ExerciseTrend,
  WorkoutSession,
  UserProfile,
} from '../types';
import { COMPOUND_EXERCISE_IDS } from '../constants/exercises';
import {
  PROGRESSION_WEIGHT_THRESHOLD,
  PROGRESSION_MIN_WEEKS,
  PLATEAU_VARIANCE_THRESHOLD,
  PLATEAU_MIN_WEEKS,
  DISRUPTION_MIN_WEEKS,
  DISRUPTION_CONSISTENCY_THRESHOLD,
  INITIAL_PHASE_WEEKS,
} from '../constants/gamification';
import {
  percentChange,
  coefficientOfVariation,
  maxWorkingWeight,
  calculateVolume,
  average,
  clamp,
} from '../utils/mathUtils';
import {
  today,
  weeksBetween,
  groupByWeek,
  trailingWeekRange,
  filterDatesInRange,
} from '../utils/dateUtils';

// ─── Public API ────────────────────────────────────────────────────

/**
 * Perform a full progression analysis on the user's workout history.
 *
 * Decision tree (evaluated top-to-bottom, first match wins):
 * 1. If < INITIAL_PHASE_WEEKS since onboarding → "initial"
 * 2. If consistency score < DISRUPTION threshold for DISRUPTION_MIN_WEEKS → "disruption"
 * 3. If compound weight CV < PLATEAU threshold for PLATEAU_MIN_WEEKS → "plateau"
 * 4. If compound weight % change > PROGRESSION threshold over PROGRESSION_MIN_WEEKS → "progression"
 * 5. Default fallback → "initial" (not enough data to classify)
 */
export function analyzeProgression(
  sessions: WorkoutSession[],
  profile: UserProfile
): ProgressionAnalysis {
  const currentDate = today();
  const weeksSinceOnboarding = weeksBetween(profile.createdAt, currentDate);

  // Build exercise trends across the full trailing window (up to 6 weeks)
  const maxTrailingWeeks = Math.min(weeksSinceOnboarding, 6);
  const exerciseTrends = buildExerciseTrends(sessions, maxTrailingWeeks);
  const compoundTrends = exerciseTrends.filter((t) =>
    COMPOUND_EXERCISE_IDS.includes(t.exerciseId)
  );

  // Calculate consistency score
  const consistencyScore = calculateConsistency(
    sessions,
    profile.weeklySessionTarget,
    maxTrailingWeeks
  );

  // Overall volume/weight change (across compound movements)
  const overallWeightChange = compoundTrends.length > 0
    ? average(compoundTrends.map((t) => t.percentChange))
    : 0;
  const overallVolumeChange = compoundTrends.length > 0
    ? average(compoundTrends.map((t) => t.volumeChange))
    : 0;

  // ── Decision Tree ────────────────────────────────────────────

  // 1. Initial phase
  if (weeksSinceOnboarding < INITIAL_PHASE_WEEKS) {
    return buildAnalysis(
      'initial',
      0.5,
      consistencyScore,
      weeksSinceOnboarding,
      exerciseTrends,
      compoundTrends,
      overallVolumeChange,
      overallWeightChange
    );
  }

  // 2. Disruption check (highest priority after initial)
  if (
    maxTrailingWeeks >= DISRUPTION_MIN_WEEKS &&
    consistencyScore < DISRUPTION_CONSISTENCY_THRESHOLD
  ) {
    const confidence = clamp(
      1 - consistencyScore, // lower consistency → higher confidence in disruption
      0.3,
      1.0
    );
    return buildAnalysis(
      'disruption',
      confidence,
      consistencyScore,
      maxTrailingWeeks,
      exerciseTrends,
      compoundTrends,
      overallVolumeChange,
      overallWeightChange
    );
  }

  // 3. Plateau check
  if (maxTrailingWeeks >= PLATEAU_MIN_WEEKS && compoundTrends.length > 0) {
    const weightValues = getCompoundMaxWeights(sessions, PLATEAU_MIN_WEEKS);
    const cv = coefficientOfVariation(weightValues);

    if (cv < PLATEAU_VARIANCE_THRESHOLD && consistencyScore >= DISRUPTION_CONSISTENCY_THRESHOLD) {
      const confidence = clamp(
        1 - cv / PLATEAU_VARIANCE_THRESHOLD, // lower CV → higher confidence
        0.4,
        0.95
      );
      return buildAnalysis(
        'plateau',
        confidence,
        consistencyScore,
        maxTrailingWeeks,
        exerciseTrends,
        compoundTrends,
        overallVolumeChange,
        overallWeightChange
      );
    }
  }

  // 4. Progression check
  if (
    maxTrailingWeeks >= PROGRESSION_MIN_WEEKS &&
    consistencyScore >= DISRUPTION_CONSISTENCY_THRESHOLD &&
    overallWeightChange > PROGRESSION_WEIGHT_THRESHOLD
  ) {
    const confidence = clamp(
      overallWeightChange / (PROGRESSION_WEIGHT_THRESHOLD * 3), // scale confidence
      0.4,
      0.95
    );
    return buildAnalysis(
      'progression',
      confidence,
      consistencyScore,
      maxTrailingWeeks,
      exerciseTrends,
      compoundTrends,
      overallVolumeChange,
      overallWeightChange
    );
  }

  // 5. Fallback: not enough data to classify
  return buildAnalysis(
    'initial',
    0.3,
    consistencyScore,
    maxTrailingWeeks,
    exerciseTrends,
    compoundTrends,
    overallVolumeChange,
    overallWeightChange
  );
}

// ─── Internal Helpers ──────────────────────────────────────────────

function buildAnalysis(
  state: ProgressionState,
  confidence: number,
  consistencyScore: number,
  weeksCovered: number,
  exerciseTrends: ExerciseTrend[],
  compoundMovementTrends: ExerciseTrend[],
  overallVolumeChange: number,
  overallWeightChange: number
): ProgressionAnalysis {
  return {
    state,
    confidence,
    consistencyScore,
    weeksCovered,
    exerciseTrends,
    compoundMovementTrends,
    overallVolumeChange,
    overallWeightChange,
    triggeredAt: today(),
  };
}

/**
 * Calculate consistency: (actual sessions / expected sessions) over trailing weeks.
 * Returns a 0-1 score.
 */
function calculateConsistency(
  sessions: WorkoutSession[],
  weeklyTarget: number,
  trailingWeeks: number
): number {
  if (trailingWeeks === 0 || weeklyTarget === 0) return 0;

  const { start, end } = trailingWeekRange(today(), trailingWeeks);
  const sessionDates = sessions
    .filter((s) => s.completed)
    .map((s) => s.date);
  const inRange = filterDatesInRange(sessionDates, start, end);

  const expectedSessions = weeklyTarget * trailingWeeks;
  return clamp(inRange.length / expectedSessions, 0, 1);
}

/**
 * Build per-exercise trend data comparing "first half" to "second half"
 * of the trailing period.
 */
function buildExerciseTrends(
  sessions: WorkoutSession[],
  trailingWeeks: number
): ExerciseTrend[] {
  if (trailingWeeks < 2 || sessions.length < 2) return [];

  const { start, end } = trailingWeekRange(today(), trailingWeeks);
  const inRange = sessions.filter(
    (s) =>
      s.completed &&
      s.date >= start &&
      s.date <= end
  );

  // Split into first half and second half
  const midpoint = Math.floor(inRange.length / 2);
  const firstHalf = inRange.slice(0, midpoint);
  const secondHalf = inRange.slice(midpoint);

  // Aggregate per exercise
  const exerciseIds = new Set<string>();
  inRange.forEach((s) => s.exercises.forEach((e) => exerciseIds.add(e.exerciseId)));

  const trends: ExerciseTrend[] = [];

  for (const exId of exerciseIds) {
    const firstWeights = extractMaxWeights(firstHalf, exId);
    const secondWeights = extractMaxWeights(secondHalf, exId);
    const firstVolumes = extractVolumes(firstHalf, exId);
    const secondVolumes = extractVolumes(secondHalf, exId);

    if (firstWeights.length === 0 || secondWeights.length === 0) continue;

    const avgFirstWeight = average(firstWeights);
    const avgSecondWeight = average(secondWeights);
    const avgFirstVol = average(firstVolumes);
    const avgSecondVol = average(secondVolumes);

    const allWeights = [...firstWeights, ...secondWeights];
    const exerciseName =
      inRange
        .flatMap((s) => s.exercises)
        .find((e) => e.exerciseId === exId)?.exerciseName ?? exId;

    trends.push({
      exerciseId: exId,
      exerciseName,
      percentChange: percentChange(avgFirstWeight, avgSecondWeight),
      volumeChange: percentChange(avgFirstVol, avgSecondVol),
      dataPoints: allWeights.length,
      averageWeight: average(allWeights),
      maxWeight: Math.max(...allWeights),
    });
  }

  return trends;
}

/** Extract the max working weight per session for a given exercise */
function extractMaxWeights(sessions: WorkoutSession[], exerciseId: string): number[] {
  const weights: number[] = [];
  for (const session of sessions) {
    for (const ex of session.exercises) {
      if (ex.exerciseId === exerciseId) {
        const maxW = maxWorkingWeight(ex.sets);
        if (maxW > 0) weights.push(maxW);
      }
    }
  }
  return weights;
}

/** Extract total volume per session for a given exercise */
function extractVolumes(sessions: WorkoutSession[], exerciseId: string): number[] {
  const volumes: number[] = [];
  for (const session of sessions) {
    for (const ex of session.exercises) {
      if (ex.exerciseId === exerciseId) {
        const vol = calculateVolume(ex.sets);
        if (vol > 0) volumes.push(vol);
      }
    }
  }
  return volumes;
}

/**
 * Get the max working weight across all compound exercises per session
 * over a trailing period. Used for plateau CV calculation.
 */
function getCompoundMaxWeights(sessions: WorkoutSession[], trailingWeeks: number): number[] {
  const { start, end } = trailingWeekRange(today(), trailingWeeks);
  const weights: number[] = [];

  for (const session of sessions) {
    if (!session.completed || session.date < start || session.date > end) continue;
    for (const ex of session.exercises) {
      if (COMPOUND_EXERCISE_IDS.includes(ex.exerciseId)) {
        const maxW = maxWorkingWeight(ex.sets);
        if (maxW > 0) weights.push(maxW);
      }
    }
  }

  return weights;
}
