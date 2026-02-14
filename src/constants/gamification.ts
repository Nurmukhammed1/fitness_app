import { MissionTemplate, NarrativeArc } from '../types';

// ─── XP & Leveling ────────────────────────────────────────────────

/**
 * XP required per level. Uses a simple quadratic curve:
 *   xpForLevel(n) = BASE_XP + (n - 1) * XP_INCREMENT
 *
 * Deterministic, no ML.
 */
export const XP_BASE = 100;
export const XP_INCREMENT = 50;

export function xpRequiredForLevel(level: number): number {
  return XP_BASE + (level - 1) * XP_INCREMENT;
}

/** Daily login bonus XP */
export const DAILY_LOGIN_XP = 25;
export const DAILY_LOGIN_CURRENCY = 5;

/** Streak bonus multiplier: streak length → XP multiplier */
export function streakMultiplier(streak: number): number {
  if (streak <= 1) return 1.0;
  if (streak <= 3) return 1.1;
  if (streak <= 7) return 1.25;
  if (streak <= 14) return 1.4;
  if (streak <= 30) return 1.6;
  return 2.0; // 30+ day streak
}

// ─── Progression Thresholds ────────────────────────────────────────

/** State 1 (Progression / "Elena"): weight increase > this % over trailing period */
export const PROGRESSION_WEIGHT_THRESHOLD = 5; // %
/** Minimum weeks of consistent logging before progression state activates */
export const PROGRESSION_MIN_WEEKS = 3;

/** State 2 (Plateau / "Marcus"): weight variance < this % for N weeks */
export const PLATEAU_VARIANCE_THRESHOLD = 2; // %
/** Consecutive weeks of static weight to trigger plateau */
export const PLATEAU_MIN_WEEKS = 6;

/** State 3 (Disruption / "Sofia"): irregular logging for N weeks */
export const DISRUPTION_MIN_WEEKS = 2;
/** Consistency score below this threshold triggers disruption */
export const DISRUPTION_CONSISTENCY_THRESHOLD = 0.4; // 40% of target sessions

/** Initial phase duration */
export const INITIAL_PHASE_WEEKS = 2;

/** Recovery from disruption: weeks of consistent logging to scale back up */
export const REENTRY_RECOVERY_WEEKS = 2;

// ─── Narrative Arcs ────────────────────────────────────────────────

export const NARRATIVE_ARCS: Record<string, NarrativeArc> = {
  data_collection: {
    id: 'data_collection',
    title: 'Chapter Zero: The Foundation',
    description:
      'Your journey begins here. Log your workouts and let the system learn your baseline.',
    triggerState: 'initial',
    flavorTexts: [
      'Every great story starts with a single step.',
      'The data you log today shapes the challenges of tomorrow.',
      'Building your foundation — keep showing up.',
      'Consistency is the first superpower.',
    ],
    unlockMessage: 'Welcome! Complete your first two weeks to unlock your personal narrative.',
    icon: '📖',
  },

  strength_ascension: {
    id: 'strength_ascension',
    title: 'Strength Ascension',
    description:
      'Your numbers are climbing. The iron bends to your will — channel this momentum into greater challenges.',
    triggerState: 'progression',
    flavorTexts: [
      'The weights feel lighter every week. You are ascending.',
      'Progress is not given — it is forged. And you are forging it.',
      'Like Elena, you have found your rhythm. Push further.',
      'Each session is another step up the mountain.',
      'The bar does not lie. Your strength is growing.',
    ],
    unlockMessage:
      '🏆 Narrative Arc Unlocked: Strength Ascension — Your consistent progression has been recognized!',
    icon: '⚔️',
  },

  forge_resilience: {
    id: 'forge_resilience',
    title: 'Forge Resilience',
    description:
      'Plateaus are not failure — they are the forge where real strength is tempered. Shift focus and build deeper.',
    triggerState: 'plateau',
    flavorTexts: [
      'The plateau is where warriors are made.',
      'Like Marcus, you stand firm. Strength is not always measured by the number on the bar.',
      'Volume, consistency, technique — these are your new edges.',
      'Periodization is science, not setback. Trust the process.',
      'The strongest steel is forged in the hottest fire.',
    ],
    unlockMessage:
      '🛡️ Narrative Arc Unlocked: Forge Resilience — Plateaus are stepping stones, not walls.',
    icon: '🛡️',
  },

  reentry_protocol: {
    id: 'reentry_protocol',
    title: 'Re-entry Protocol',
    description:
      'Life happens. The path back starts with a single session. No judgement — only forward motion.',
    triggerState: 'disruption',
    flavorTexts: [
      'Like Sofia, you return. And returning is what matters.',
      'The hardest rep is the one that gets you back in the gym.',
      'No shame in the detour. The path is still here.',
      'One session. That is all it takes to restart.',
      'Welcome back. The journey continues.',
    ],
    unlockMessage:
      '🔄 Re-entry Protocol Activated — Small steps back to full power. We are here for it.',
    icon: '🔄',
  },
};

// ─── Mission Templates ─────────────────────────────────────────────

export const MISSION_TEMPLATES: MissionTemplate[] = [
  // ── Tutorial / Initial Phase ──────────────────────────────────
  {
    id: 'tut_first_login',
    title: 'First Steps',
    descriptionTemplate: 'Log in for {target} day(s)',
    category: 'tutorial',
    difficulty: 'easy',
    narrativeArcId: 'data_collection',
    baseTarget: 1,
    targetScaleByExperience: { beginner: 1, intermediate: 1, advanced: 1 },
    baseXP: 50,
    baseCurrency: 10,
    durationDays: 7,
  },
  {
    id: 'tut_first_workout',
    title: 'Break the Seal',
    descriptionTemplate: 'Log your first workout session',
    category: 'tutorial',
    difficulty: 'easy',
    narrativeArcId: 'data_collection',
    baseTarget: 1,
    targetScaleByExperience: { beginner: 1, intermediate: 1, advanced: 1 },
    baseXP: 100,
    baseCurrency: 20,
    durationDays: 7,
  },
  {
    id: 'tut_log_three',
    title: 'Building Habit',
    descriptionTemplate: 'Complete {target} workout sessions',
    category: 'tutorial',
    difficulty: 'easy',
    narrativeArcId: 'data_collection',
    baseTarget: 3,
    targetScaleByExperience: { beginner: 1, intermediate: 1, advanced: 1 },
    baseXP: 150,
    baseCurrency: 30,
    durationDays: 14,
  },

  // ── Consistency Missions ──────────────────────────────────────
  {
    id: 'con_weekly_sessions',
    title: 'Weekly Warrior',
    descriptionTemplate: 'Complete {target} sessions this week',
    category: 'consistency',
    difficulty: 'medium',
    narrativeArcId: 'strength_ascension',
    baseTarget: 4,
    targetScaleByExperience: { beginner: 0.75, intermediate: 1, advanced: 1.25 },
    baseXP: 200,
    baseCurrency: 40,
    durationDays: 7,
  },
  {
    id: 'con_streak_3',
    title: 'Three-Day Fire',
    descriptionTemplate: 'Train {target} consecutive days',
    category: 'streak',
    difficulty: 'medium',
    narrativeArcId: 'strength_ascension',
    baseTarget: 3,
    targetScaleByExperience: { beginner: 1, intermediate: 1, advanced: 1 },
    baseXP: 250,
    baseCurrency: 50,
    durationDays: 7,
  },
  {
    id: 'con_streak_5',
    title: 'Five-Day Inferno',
    descriptionTemplate: 'Train {target} consecutive days',
    category: 'streak',
    difficulty: 'hard',
    narrativeArcId: 'strength_ascension',
    baseTarget: 5,
    targetScaleByExperience: { beginner: 0.6, intermediate: 1, advanced: 1 },
    baseXP: 400,
    baseCurrency: 80,
    durationDays: 10,
  },

  // ── Volume / Plateau-Focused Missions ─────────────────────────
  {
    id: 'vol_accumulate',
    title: 'Volume Architect',
    descriptionTemplate: 'Accumulate {target} kg of total volume this week',
    category: 'volume',
    difficulty: 'medium',
    narrativeArcId: 'forge_resilience',
    baseTarget: 10000,
    targetScaleByExperience: { beginner: 0.5, intermediate: 1, advanced: 1.5 },
    baseXP: 300,
    baseCurrency: 60,
    durationDays: 7,
  },
  {
    id: 'vol_technique_notes',
    title: 'Mindful Lifting',
    descriptionTemplate: 'Add technique notes to {target} exercises',
    category: 'technique',
    difficulty: 'easy',
    narrativeArcId: 'forge_resilience',
    baseTarget: 3,
    targetScaleByExperience: { beginner: 1, intermediate: 1, advanced: 1 },
    baseXP: 150,
    baseCurrency: 30,
    durationDays: 7,
  },
  {
    id: 'vol_try_new',
    title: 'Expand Your Arsenal',
    descriptionTemplate: 'Try {target} exercise(s) you have not logged before',
    category: 'exploration',
    difficulty: 'medium',
    narrativeArcId: 'forge_resilience',
    baseTarget: 2,
    targetScaleByExperience: { beginner: 0.5, intermediate: 1, advanced: 1 },
    baseXP: 200,
    baseCurrency: 40,
    durationDays: 14,
  },
  {
    id: 'vol_consistency_plateau',
    title: 'Steady Hands',
    descriptionTemplate: 'Complete {target} sessions this week (consistency wins)',
    category: 'consistency',
    difficulty: 'medium',
    narrativeArcId: 'forge_resilience',
    baseTarget: 3,
    targetScaleByExperience: { beginner: 0.67, intermediate: 1, advanced: 1.33 },
    baseXP: 200,
    baseCurrency: 40,
    durationDays: 7,
  },

  // ── Re-entry / Disruption Missions ────────────────────────────
  {
    id: 'reentry_single_session',
    title: 'Welcome Back',
    descriptionTemplate: 'Log {target} workout session — just one',
    category: 'reentry',
    difficulty: 'easy',
    narrativeArcId: 'reentry_protocol',
    baseTarget: 1,
    targetScaleByExperience: { beginner: 1, intermediate: 1, advanced: 1 },
    baseXP: 100,
    baseCurrency: 25,
    durationDays: 7,
  },
  {
    id: 'reentry_two_sessions',
    title: 'Gaining Ground',
    descriptionTemplate: 'Complete {target} sessions this week',
    category: 'reentry',
    difficulty: 'easy',
    narrativeArcId: 'reentry_protocol',
    baseTarget: 2,
    targetScaleByExperience: { beginner: 1, intermediate: 1, advanced: 1 },
    baseXP: 150,
    baseCurrency: 35,
    durationDays: 7,
  },
  {
    id: 'reentry_notes',
    title: 'Reflect & Return',
    descriptionTemplate: 'Add notes to {target} workout session(s)',
    category: 'reentry',
    difficulty: 'easy',
    narrativeArcId: 'reentry_protocol',
    baseTarget: 1,
    targetScaleByExperience: { beginner: 1, intermediate: 1, advanced: 1 },
    baseXP: 75,
    baseCurrency: 15,
    durationDays: 7,
  },
];

/** Mission templates indexed by narrative arc for quick lookup */
export const MISSIONS_BY_ARC: Record<string, MissionTemplate[]> = MISSION_TEMPLATES.reduce(
  (acc, t) => {
    const key = t.narrativeArcId;
    if (!acc[key]) acc[key] = [];
    acc[key].push(t);
    return acc;
  },
  {} as Record<string, MissionTemplate[]>
);
