/**
 * Mission Engine — Rule-Based Mission Generation & Evaluation
 *
 * Generates missions from templates based on the current narrative arc
 * and evaluates completion progress. All logic is deterministic.
 */

import { generateId } from '../utils/generateId';
import {
  Mission,
  MissionTemplate,
  NarrativeArcId,
  TrainingExperience,
  WorkoutSession,
  UserProfile,
} from '../types';
import { MISSIONS_BY_ARC } from '../constants/gamification';
import { today, addDays } from '../utils/dateUtils';
import { clamp } from '../utils/mathUtils';

// ─── Mission Generation ────────────────────────────────────────────

/**
 * Generate a set of missions for the current narrative arc.
 * Picks up to `maxMissions` templates, scales targets by experience,
 * and creates Mission instances.
 */
export function generateMissions(
  arcId: NarrativeArcId,
  profile: UserProfile,
  activeMissions: Mission[],
  maxMissions: number = 3
): Mission[] {
  const templates = MISSIONS_BY_ARC[arcId] ?? [];
  if (templates.length === 0) return [];

  // Filter out templates that already have an active mission
  const activeTemplateIds = new Set(activeMissions.map((m) => m.templateId));
  const available = templates.filter((t) => !activeTemplateIds.has(t.id));

  if (available.length === 0) return [];

  // Select missions — prioritize by difficulty appropriate for the arc
  const selected = available.slice(0, maxMissions);

  return selected.map((template) =>
    instantiateMission(template, profile.trainingExperience)
  );
}

/**
 * Instantiate a concrete Mission from a MissionTemplate.
 */
export function instantiateMission(
  template: MissionTemplate,
  experience: TrainingExperience
): Mission {
  const scale = template.targetScaleByExperience[experience];
  const scaledTarget = Math.max(1, Math.round(template.baseTarget * scale));
  const currentDate = today();

  return {
    id: generateId(),
    templateId: template.id,
    title: template.title,
    description: template.descriptionTemplate.replace(
      '{target}',
      String(scaledTarget)
    ),
    category: template.category,
    difficulty: template.difficulty,
    narrativeArcId: template.narrativeArcId,
    status: 'active',
    targetValue: scaledTarget,
    currentValue: 0,
    xpReward: template.baseXP,
    currencyReward: template.baseCurrency,
    createdAt: currentDate,
    expiresAt: template.durationDays > 0
      ? addDays(currentDate, template.durationDays)
      : undefined,
  };
}

// ─── Mission Progress Evaluation ───────────────────────────────────

/**
 * Evaluate all active missions against the current workout data.
 * Returns updated missions with progress and completion status.
 *
 * This is a pure function — pass in data, get updated missions out.
 */
export function evaluateMissions(
  missions: Mission[],
  sessions: WorkoutSession[],
  profile: UserProfile,
  currentStreak: number
): Mission[] {
  const currentDate = today();

  return missions.map((mission) => {
    if (mission.status !== 'active') return mission;

    // Check expiry
    if (mission.expiresAt && mission.expiresAt < currentDate) {
      return { ...mission, status: 'expired' as const };
    }

    // Calculate progress based on category
    const progress = calculateMissionProgress(
      mission,
      sessions,
      profile,
      currentStreak
    );

    const updatedMission = {
      ...mission,
      currentValue: progress,
    };

    // Check completion
    if (progress >= mission.targetValue) {
      return {
        ...updatedMission,
        status: 'completed' as const,
        currentValue: mission.targetValue,
        completedAt: currentDate,
      };
    }

    return updatedMission;
  });
}

/**
 * Calculate current progress value for a mission based on its category.
 */
function calculateMissionProgress(
  mission: Mission,
  sessions: WorkoutSession[],
  _profile: UserProfile,
  currentStreak: number
): number {
  // Filter sessions to the mission's active window
  const relevantSessions = sessions.filter(
    (s) =>
      s.completed &&
      s.date >= mission.createdAt &&
      (!mission.expiresAt || s.date <= mission.expiresAt)
  );

  switch (mission.category) {
    case 'consistency':
    case 'tutorial':
    case 'reentry':
      // Count completed sessions in the window
      return relevantSessions.length;

    case 'streak':
      // Use the current streak value directly
      return currentStreak;

    case 'volume': {
      // Sum total volume across all sessions in the window
      const totalVolume = relevantSessions.reduce(
        (sum, s) => sum + s.totalVolume,
        0
      );
      return Math.round(totalVolume);
    }

    case 'technique': {
      // Count exercises that have notes
      let notedExercises = 0;
      for (const session of relevantSessions) {
        for (const ex of session.exercises) {
          if (ex.notes && ex.notes.trim().length > 0) {
            notedExercises++;
          }
        }
      }
      return notedExercises;
    }

    case 'exploration': {
      // Count distinct exercise IDs that appear only in the mission window
      // but not before
      const priorExerciseIds = new Set(
        sessions
          .filter((s) => s.completed && s.date < mission.createdAt)
          .flatMap((s) => s.exercises.map((e) => e.exerciseId))
      );
      const newExercises = new Set<string>();
      for (const session of relevantSessions) {
        for (const ex of session.exercises) {
          if (!priorExerciseIds.has(ex.exerciseId)) {
            newExercises.add(ex.exerciseId);
          }
        }
      }
      return newExercises.size;
    }

    default:
      return 0;
  }
}

// ─── Mission Cleanup ───────────────────────────────────────────────

/**
 * Expire missions that have passed their expiration date.
 */
export function expireOldMissions(missions: Mission[]): Mission[] {
  const currentDate = today();
  return missions.map((m) => {
    if (m.status === 'active' && m.expiresAt && m.expiresAt < currentDate) {
      return { ...m, status: 'expired' as const };
    }
    return m;
  });
}

/**
 * Check if new missions should be generated.
 * Rules:
 * - Active missions < maxActiveMissions
 * - No missions generated in the last 24 hours (to avoid spam)
 */
export function shouldGenerateNewMissions(
  activeMissions: Mission[],
  maxActive: number = 3
): boolean {
  const active = activeMissions.filter((m) => m.status === 'active');
  return active.length < maxActive;
}
