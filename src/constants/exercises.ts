import { Exercise } from '../types';

/**
 * Built-in exercise database.
 * Users can log custom exercises, but these are the defaults
 * used for compound-movement tracking in the progression analyzer.
 */
export const EXERCISES: Exercise[] = [
  // ─── Compound Movements ────────────────────────────────────────
  {
    id: 'ex_barbell_squat',
    name: 'Barbell Back Squat',
    category: 'compound',
    primaryMuscle: 'quadriceps',
    secondaryMuscles: ['glutes', 'hamstrings', 'core'],
    isCompound: true,
  },
  {
    id: 'ex_bench_press',
    name: 'Barbell Bench Press',
    category: 'compound',
    primaryMuscle: 'chest',
    secondaryMuscles: ['triceps', 'shoulders'],
    isCompound: true,
  },
  {
    id: 'ex_deadlift',
    name: 'Conventional Deadlift',
    category: 'compound',
    primaryMuscle: 'back',
    secondaryMuscles: ['hamstrings', 'glutes', 'forearms', 'core'],
    isCompound: true,
  },
  {
    id: 'ex_overhead_press',
    name: 'Overhead Press',
    category: 'compound',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['triceps', 'core'],
    isCompound: true,
  },
  {
    id: 'ex_barbell_row',
    name: 'Barbell Row',
    category: 'compound',
    primaryMuscle: 'back',
    secondaryMuscles: ['biceps', 'forearms'],
    isCompound: true,
  },
  {
    id: 'ex_front_squat',
    name: 'Front Squat',
    category: 'compound',
    primaryMuscle: 'quadriceps',
    secondaryMuscles: ['glutes', 'core'],
    isCompound: true,
  },
  {
    id: 'ex_romanian_deadlift',
    name: 'Romanian Deadlift',
    category: 'compound',
    primaryMuscle: 'hamstrings',
    secondaryMuscles: ['glutes', 'back'],
    isCompound: true,
  },
  {
    id: 'ex_pullup',
    name: 'Pull-Up',
    category: 'bodyweight',
    primaryMuscle: 'back',
    secondaryMuscles: ['biceps', 'forearms'],
    isCompound: true,
  },
  {
    id: 'ex_dip',
    name: 'Dip',
    category: 'bodyweight',
    primaryMuscle: 'chest',
    secondaryMuscles: ['triceps', 'shoulders'],
    isCompound: true,
  },

  // ─── Isolation Movements ───────────────────────────────────────
  {
    id: 'ex_bicep_curl',
    name: 'Dumbbell Bicep Curl',
    category: 'isolation',
    primaryMuscle: 'biceps',
    secondaryMuscles: ['forearms'],
    isCompound: false,
  },
  {
    id: 'ex_tricep_pushdown',
    name: 'Tricep Pushdown',
    category: 'isolation',
    primaryMuscle: 'triceps',
    secondaryMuscles: [],
    isCompound: false,
  },
  {
    id: 'ex_lateral_raise',
    name: 'Lateral Raise',
    category: 'isolation',
    primaryMuscle: 'shoulders',
    secondaryMuscles: [],
    isCompound: false,
  },
  {
    id: 'ex_leg_curl',
    name: 'Leg Curl',
    category: 'isolation',
    primaryMuscle: 'hamstrings',
    secondaryMuscles: [],
    isCompound: false,
  },
  {
    id: 'ex_leg_extension',
    name: 'Leg Extension',
    category: 'isolation',
    primaryMuscle: 'quadriceps',
    secondaryMuscles: [],
    isCompound: false,
  },
  {
    id: 'ex_calf_raise',
    name: 'Calf Raise',
    category: 'isolation',
    primaryMuscle: 'calves',
    secondaryMuscles: [],
    isCompound: false,
  },
  {
    id: 'ex_chest_fly',
    name: 'Dumbbell Chest Fly',
    category: 'isolation',
    primaryMuscle: 'chest',
    secondaryMuscles: [],
    isCompound: false,
  },
  {
    id: 'ex_face_pull',
    name: 'Face Pull',
    category: 'isolation',
    primaryMuscle: 'shoulders',
    secondaryMuscles: ['back'],
    isCompound: false,
  },
  {
    id: 'ex_plank',
    name: 'Plank',
    category: 'bodyweight',
    primaryMuscle: 'core',
    secondaryMuscles: [],
    isCompound: false,
  },
  {
    id: 'ex_crunch',
    name: 'Crunch',
    category: 'bodyweight',
    primaryMuscle: 'core',
    secondaryMuscles: [],
    isCompound: false,
  },
];

/** Quick lookup for compound exercises (used by plateau detection) */
export const COMPOUND_EXERCISE_IDS = EXERCISES
  .filter((e) => e.isCompound)
  .map((e) => e.id);

/** Map exercise ID → Exercise for O(1) lookups */
export const EXERCISE_MAP: Record<string, Exercise> = Object.fromEntries(
  EXERCISES.map((e) => [e.id, e])
);
