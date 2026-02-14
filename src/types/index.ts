// ─── User & Profile ────────────────────────────────────────────────

export type TrainingExperience = 'beginner' | 'intermediate' | 'advanced';

export type FitnessObjective =
  | 'strength'
  | 'hypertrophy'
  | 'endurance'
  | 'weight_loss'
  | 'general_fitness';

export interface UserProfile {
  id: string;
  name: string;
  trainingExperience: TrainingExperience;
  primaryObjective: FitnessObjective;
  secondaryObjective?: FitnessObjective;
  weeklySessionTarget: number; // how many sessions/week the user aims for
  createdAt: string; // ISO date
  onboardingCompleted: boolean;
}

// ─── Exercises ─────────────────────────────────────────────────────

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'quadriceps'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'core'
  | 'forearms';

export type ExerciseCategory = 'compound' | 'isolation' | 'bodyweight' | 'cardio';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  isCompound: boolean; // used by plateau detection
}

// ─── Workout Logging ───────────────────────────────────────────────

export interface WorkoutSet {
  id: string;
  reps: number;
  weight: number; // in kg (or user's unit)
  rpe?: number; // rate of perceived exertion 1-10
  isWarmup: boolean;
}

export interface LoggedExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  sets: WorkoutSet[];
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  date: string; // ISO date
  startTime: string; // ISO datetime
  endTime?: string; // ISO datetime
  exercises: LoggedExercise[];
  notes?: string;
  totalVolume: number; // sum of (sets × reps × weight)
  completed: boolean;
}

// ─── Progression Analysis ──────────────────────────────────────────

/**
 * The three core progression states as defined by the gamification engine.
 * These are deterministic classifications — no ML involved.
 */
export type ProgressionState = 'progression' | 'plateau' | 'disruption' | 'initial';

export interface ExerciseTrend {
  exerciseId: string;
  exerciseName: string;
  percentChange: number; // trailing period weight change (%)
  volumeChange: number; // trailing period volume change (%)
  dataPoints: number; // how many sessions include this exercise
  averageWeight: number;
  maxWeight: number;
}

export interface ProgressionAnalysis {
  state: ProgressionState;
  confidence: number; // 0-1, how confident based on data density
  consistencyScore: number; // 0-1, session regularity
  weeksCovered: number;
  exerciseTrends: ExerciseTrend[];
  compoundMovementTrends: ExerciseTrend[];
  overallVolumeChange: number; // % change
  overallWeightChange: number; // % change on key lifts
  triggeredAt: string; // ISO date
}

// ─── Gamification ──────────────────────────────────────────────────

export type NarrativeArcId =
  | 'strength_ascension'   // State 1: Progression ("Elena")
  | 'forge_resilience'     // State 2: Plateau ("Marcus")
  | 'reentry_protocol'     // State 3: Disruption ("Sofia")
  | 'data_collection'      // Initial phase (Weeks 1-2)
  | 'none';

export interface NarrativeArc {
  id: NarrativeArcId;
  title: string;
  description: string;
  triggerState: ProgressionState;
  flavorTexts: string[]; // rotating motivational messages
  unlockMessage: string;
  icon: string; // emoji or icon name
}

// ─── Missions ──────────────────────────────────────────────────────

export type MissionCategory =
  | 'consistency' // "Complete X sessions this week"
  | 'volume'      // "Accumulate X total volume"
  | 'technique'   // "Log notes on 3 exercises"
  | 'exploration' // "Try a new exercise"
  | 'streak'      // "Train X days in a row"
  | 'reentry'     // lightweight comeback missions
  | 'tutorial';   // initial onboarding missions

export type MissionStatus = 'active' | 'completed' | 'expired' | 'locked';

export type MissionDifficulty = 'easy' | 'medium' | 'hard' | 'epic';

export interface Mission {
  id: string;
  templateId: string;
  title: string;
  description: string;
  category: MissionCategory;
  difficulty: MissionDifficulty;
  narrativeArcId: NarrativeArcId;
  status: MissionStatus;
  // Progress tracking
  targetValue: number;
  currentValue: number;
  // Rewards
  xpReward: number;
  currencyReward: number;
  // Timing
  createdAt: string; // ISO date
  expiresAt?: string; // ISO date
  completedAt?: string; // ISO date
}

export interface MissionTemplate {
  id: string;
  title: string;
  descriptionTemplate: string; // can include {target} placeholder
  category: MissionCategory;
  difficulty: MissionDifficulty;
  narrativeArcId: NarrativeArcId;
  // Scaling parameters
  baseTarget: number;
  targetScaleByExperience: Record<TrainingExperience, number>;
  // Reward parameters
  baseXP: number;
  baseCurrency: number;
  // Duration in days (0 = no expiry)
  durationDays: number;
}

// ─── Rewards & Economy ─────────────────────────────────────────────

export interface RewardState {
  totalXP: number;
  level: number;
  currentLevelXP: number; // XP earned in current level
  xpToNextLevel: number;
  currency: number; // for cosmetics
  currentStreak: number; // consecutive days with activity
  longestStreak: number;
  lastActivityDate: string; // ISO date
  dailyLoginClaimed: boolean;
  dailyLoginLastClaimed?: string; // ISO date
}

// ─── Gamification State (Aggregate) ────────────────────────────────

export interface GamificationState {
  currentNarrativeArcId: NarrativeArcId;
  narrativeArcHistory: Array<{
    arcId: NarrativeArcId;
    startedAt: string;
    endedAt?: string;
  }>;
  activeMissions: Mission[];
  completedMissions: Mission[];
  lastAnalysis?: ProgressionAnalysis;
  phaseWeek: number; // weeks since onboarding
  isInitialPhase: boolean; // true for first 2 weeks
  rewards: RewardState;
}

// ─── App-Level ─────────────────────────────────────────────────────

export type AppScreen =
  | 'Onboarding'
  | 'Dashboard'
  | 'WorkoutLogger'
  | 'Missions'
  | 'Profile';

export interface AppState {
  isReady: boolean;
  hasCompletedOnboarding: boolean;
}
