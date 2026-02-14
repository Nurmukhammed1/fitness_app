/**
 * Workout Store — Session Logging and History
 *
 * The primary data input layer. All workout data is stored here
 * and consumed by the engine for progression analysis.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateId } from '../utils/generateId';
import {
  WorkoutSession,
  LoggedExercise,
  WorkoutSet,
} from '../types';
import { today, now } from '../utils/dateUtils';
import { calculateVolume } from '../utils/mathUtils';

interface WorkoutState {
  sessions: WorkoutSession[];
  currentSession: WorkoutSession | null;

  // Session lifecycle
  startSession: () => void;
  endSession: (notes?: string) => void;
  discardSession: () => void;

  // Exercise management within a session
  addExercise: (exerciseId: string, exerciseName: string) => void;
  removeExercise: (loggedExerciseId: string) => void;
  updateExerciseNotes: (loggedExerciseId: string, notes: string) => void;

  // Set management within an exercise
  addSet: (loggedExerciseId: string, set: Omit<WorkoutSet, 'id'>) => void;
  updateSet: (loggedExerciseId: string, setId: string, updates: Partial<WorkoutSet>) => void;
  removeSet: (loggedExerciseId: string, setId: string) => void;

  // Queries
  getSessionsByDateRange: (start: string, end: string) => WorkoutSession[];
  getRecentSessions: (count: number) => WorkoutSession[];
  getTotalSessionCount: () => number;
}

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set, get) => ({
      sessions: [],
      currentSession: null,

      // ── Session Lifecycle ──────────────────────────────────────

      startSession: () => {
        const session: WorkoutSession = {
          id: generateId(),
          date: today(),
          startTime: now(),
          exercises: [],
          totalVolume: 0,
          completed: false,
        };
        set({ currentSession: session });
      },

      endSession: (notes) => {
        const current = get().currentSession;
        if (!current) return;

        // Calculate total volume across all exercises
        const totalVolume = current.exercises.reduce(
          (total, ex) => total + calculateVolume(ex.sets),
          0
        );

        const completed: WorkoutSession = {
          ...current,
          endTime: now(),
          notes: notes ?? current.notes,
          totalVolume,
          completed: true,
        };

        set((state) => ({
          sessions: [...state.sessions, completed],
          currentSession: null,
        }));
      },

      discardSession: () => {
        set({ currentSession: null });
      },

      // ── Exercise Management ────────────────────────────────────

      addExercise: (exerciseId, exerciseName) => {
        const loggedExercise: LoggedExercise = {
          id: generateId(),
          exerciseId,
          exerciseName,
          sets: [],
        };

        set((state) => {
          if (!state.currentSession) return state;
          return {
            currentSession: {
              ...state.currentSession,
              exercises: [...state.currentSession.exercises, loggedExercise],
            },
          };
        });
      },

      removeExercise: (loggedExerciseId) => {
        set((state) => {
          if (!state.currentSession) return state;
          return {
            currentSession: {
              ...state.currentSession,
              exercises: state.currentSession.exercises.filter(
                (e) => e.id !== loggedExerciseId
              ),
            },
          };
        });
      },

      updateExerciseNotes: (loggedExerciseId, notes) => {
        set((state) => {
          if (!state.currentSession) return state;
          return {
            currentSession: {
              ...state.currentSession,
              exercises: state.currentSession.exercises.map((e) =>
                e.id === loggedExerciseId ? { ...e, notes } : e
              ),
            },
          };
        });
      },

      // ── Set Management ─────────────────────────────────────────

      addSet: (loggedExerciseId, setData) => {
        const newSet: WorkoutSet = {
          id: generateId(),
          ...setData,
        };

        set((state) => {
          if (!state.currentSession) return state;
          return {
            currentSession: {
              ...state.currentSession,
              exercises: state.currentSession.exercises.map((e) =>
                e.id === loggedExerciseId
                  ? { ...e, sets: [...e.sets, newSet] }
                  : e
              ),
            },
          };
        });
      },

      updateSet: (loggedExerciseId, setId, updates) => {
        set((state) => {
          if (!state.currentSession) return state;
          return {
            currentSession: {
              ...state.currentSession,
              exercises: state.currentSession.exercises.map((ex) =>
                ex.id === loggedExerciseId
                  ? {
                      ...ex,
                      sets: ex.sets.map((s) =>
                        s.id === setId ? { ...s, ...updates } : s
                      ),
                    }
                  : ex
              ),
            },
          };
        });
      },

      removeSet: (loggedExerciseId, setId) => {
        set((state) => {
          if (!state.currentSession) return state;
          return {
            currentSession: {
              ...state.currentSession,
              exercises: state.currentSession.exercises.map((ex) =>
                ex.id === loggedExerciseId
                  ? { ...ex, sets: ex.sets.filter((s) => s.id !== setId) }
                  : ex
              ),
            },
          };
        });
      },

      // ── Queries ────────────────────────────────────────────────

      getSessionsByDateRange: (start, end) => {
        return get().sessions.filter(
          (s) => s.completed && s.date >= start && s.date <= end
        );
      },

      getRecentSessions: (count) => {
        const completed = get().sessions.filter((s) => s.completed);
        return completed.slice(-count);
      },

      getTotalSessionCount: () => {
        return get().sessions.filter((s) => s.completed).length;
      },
    }),
    {
      name: 'fitness-app-workouts',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
