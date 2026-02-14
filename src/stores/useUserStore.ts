/**
 * User Store — Profile, Onboarding, and Preferences
 *
 * Persisted to AsyncStorage via Zustand middleware.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  UserProfile,
  TrainingExperience,
  FitnessObjective,
} from '../types';
import { today } from '../utils/dateUtils';
import { generateId } from '../utils/generateId';

interface UserState {
  profile: UserProfile | null;
  isOnboarding: boolean;

  // Actions
  completeOnboarding: (data: {
    name: string;
    trainingExperience: TrainingExperience;
    primaryObjective: FitnessObjective;
    secondaryObjective?: FitnessObjective;
    weeklySessionTarget: number;
  }) => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  resetProfile: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      profile: null,
      isOnboarding: true,

      completeOnboarding: (data) => {
        const profile: UserProfile = {
          id: generateId(),
          name: data.name,
          trainingExperience: data.trainingExperience,
          primaryObjective: data.primaryObjective,
          secondaryObjective: data.secondaryObjective,
          weeklySessionTarget: data.weeklySessionTarget,
          createdAt: today(),
          onboardingCompleted: true,
        };
        set({ profile, isOnboarding: false });
      },

      updateProfile: (partial) =>
        set((state) => ({
          profile: state.profile
            ? { ...state.profile, ...partial }
            : null,
        })),

      resetProfile: () => set({ profile: null, isOnboarding: true }),
    }),
    {
      name: 'fitness-app-user',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
