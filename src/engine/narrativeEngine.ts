/**
 * Narrative Engine — Rule-Based Narrative Arc Management
 *
 * Determines when to trigger, transition, or deactivate narrative arcs
 * based on the output of the Progression Analyzer.
 *
 * Strictly deterministic. No ML.
 */

import {
  NarrativeArcId,
  ProgressionAnalysis,
  ProgressionState,
  GamificationState,
} from '../types';
import { NARRATIVE_ARCS, REENTRY_RECOVERY_WEEKS } from '../constants/gamification';
import { today, weeksBetween } from '../utils/dateUtils';

// ─── State → Arc Mapping ───────────────────────────────────────────

const STATE_TO_ARC: Record<ProgressionState, NarrativeArcId> = {
  initial: 'data_collection',
  progression: 'strength_ascension',
  plateau: 'forge_resilience',
  disruption: 'reentry_protocol',
};

// ─── Public API ────────────────────────────────────────────────────

/**
 * Determine the appropriate narrative arc based on the latest analysis.
 * Returns the arc ID and whether it's a new transition.
 */
export function resolveNarrativeArc(
  analysis: ProgressionAnalysis,
  currentState: GamificationState
): {
  arcId: NarrativeArcId;
  isTransition: boolean;
  transitionMessage: string | null;
} {
  const targetArcId = STATE_TO_ARC[analysis.state];
  const currentArcId = currentState.currentNarrativeArcId;

  // No change
  if (targetArcId === currentArcId) {
    return { arcId: currentArcId, isTransition: false, transitionMessage: null };
  }

  // Prevent thrashing: require minimum confidence for transitions
  if (analysis.confidence < 0.4) {
    return { arcId: currentArcId, isTransition: false, transitionMessage: null };
  }

  // Special case: recovering from disruption
  // Only transition OUT of reentry_protocol if user has been consistent
  // for REENTRY_RECOVERY_WEEKS
  if (currentArcId === 'reentry_protocol' && targetArcId !== 'reentry_protocol') {
    const lastArcEntry = currentState.narrativeArcHistory
      .filter((h) => h.arcId === 'reentry_protocol')
      .pop();

    if (lastArcEntry) {
      const weeksInReentry = weeksBetween(lastArcEntry.startedAt, today());
      if (weeksInReentry < REENTRY_RECOVERY_WEEKS) {
        // Not enough recovery time — stay in reentry
        return { arcId: 'reentry_protocol', isTransition: false, transitionMessage: null };
      }
    }
  }

  // Transition
  const arc = NARRATIVE_ARCS[targetArcId];
  return {
    arcId: targetArcId,
    isTransition: true,
    transitionMessage: arc?.unlockMessage ?? null,
  };
}

/**
 * Get a rotating flavor text for the current narrative arc.
 * Uses a deterministic index based on the current day to avoid randomness.
 */
export function getFlavorText(arcId: NarrativeArcId): string {
  const arc = NARRATIVE_ARCS[arcId];
  if (!arc || arc.flavorTexts.length === 0) return '';

  // Deterministic rotation: use day-of-year as index
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor(
    (now.getTime() - startOfYear.getTime()) / 86_400_000
  );
  const index = dayOfYear % arc.flavorTexts.length;
  return arc.flavorTexts[index];
}

/**
 * Get the full narrative arc definition.
 */
export function getNarrativeArc(arcId: NarrativeArcId) {
  return NARRATIVE_ARCS[arcId] ?? null;
}

/**
 * Build the arc history entry for a new transition.
 */
export function createArcHistoryEntry(arcId: NarrativeArcId) {
  return {
    arcId,
    startedAt: today(),
    endedAt: undefined,
  };
}

/**
 * Close out the previous arc history entry.
 */
export function closeArcHistoryEntry(
  history: GamificationState['narrativeArcHistory'],
  arcId: NarrativeArcId
): GamificationState['narrativeArcHistory'] {
  return history.map((entry) => {
    if (entry.arcId === arcId && !entry.endedAt) {
      return { ...entry, endedAt: today() };
    }
    return entry;
  });
}
