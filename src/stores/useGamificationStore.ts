/**
 * Gamification Store — Missions, Narrative Arcs, Rewards
 *
 * Orchestrates the rule-based engine modules and exposes
 * reactive state for the UI layer.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  GamificationState,
  NarrativeArcId,
  Mission,
  ProgressionAnalysis,
  WorkoutSession,
  UserProfile,
} from '../types';
import { analyzeProgression } from '../engine/progressionAnalyzer';
import {
  generateMissions,
  evaluateMissions,
  expireOldMissions,
  shouldGenerateNewMissions,
} from '../engine/missionEngine';
import {
  resolveNarrativeArc,
  createArcHistoryEntry,
  closeArcHistoryEntry,
} from '../engine/narrativeEngine';
import {
  createInitialRewardState,
  claimMissionRewards,
  claimDailyLogin,
  updateStreak,
  addXP,
} from '../engine/rewardEngine';
import { today } from '../utils/dateUtils';

interface GamificationActions {
  // Core engine tick — call after each workout or on app open
  runEngineAnalysis: (sessions: WorkoutSession[], profile: UserProfile) => void;

  // Daily login
  claimDailyLoginReward: () => void;

  // Mission management
  refreshMissions: (profile: UserProfile) => void;
  processMissionCompletion: (missionId: string) => void;

  // Streak
  recordActivity: () => void;

  // Reset
  resetGamification: () => void;
}

type GamificationStore = GamificationState & GamificationActions;

const initialState: GamificationState = {
  currentNarrativeArcId: 'data_collection',
  narrativeArcHistory: [createArcHistoryEntry('data_collection')],
  activeMissions: [],
  completedMissions: [],
  lastAnalysis: undefined,
  phaseWeek: 0,
  isInitialPhase: true,
  rewards: createInitialRewardState(),
};

export const useGamificationStore = create<GamificationStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      /**
       * Core engine tick: analyze progression, update narrative arc,
       * evaluate missions, and generate new ones if needed.
       *
       * This is the main orchestrator — call after each workout
       * completion and on app open.
       */
      runEngineAnalysis: (sessions, profile) => {
        const state = get();

        // 1. Run progression analysis
        const analysis = analyzeProgression(sessions, profile);

        // 2. Resolve narrative arc
        const arcResult = resolveNarrativeArc(analysis, state);

        // 3. Update narrative arc history if transitioning
        let narrativeArcHistory = [...state.narrativeArcHistory];
        if (arcResult.isTransition) {
          // Close previous arc
          narrativeArcHistory = closeArcHistoryEntry(
            narrativeArcHistory,
            state.currentNarrativeArcId
          );
          // Open new arc
          narrativeArcHistory.push(createArcHistoryEntry(arcResult.arcId));
        }

        // 4. Evaluate active missions
        const updatedMissions = evaluateMissions(
          state.activeMissions,
          sessions,
          profile,
          state.rewards.currentStreak
        );

        // Separate completed from still-active
        const nowCompleted = updatedMissions.filter(
          (m) => m.status === 'completed' && !state.completedMissions.find((c) => c.id === m.id)
        );
        const stillActive = expireOldMissions(
          updatedMissions.filter((m) => m.status === 'active')
        );

        // 5. Process rewards for newly completed missions
        let rewards = { ...state.rewards };
        for (const mission of nowCompleted) {
          rewards = claimMissionRewards(rewards, mission);
        }

        // 6. Generate new missions if needed
        let newMissions: Mission[] = [];
        if (shouldGenerateNewMissions(stillActive)) {
          newMissions = generateMissions(
            arcResult.arcId,
            profile,
            stillActive
          );
        }

        // 7. Determine phase
        const isInitialPhase = analysis.state === 'initial';
        const phaseWeek = analysis.weeksCovered;

        set({
          currentNarrativeArcId: arcResult.arcId,
          narrativeArcHistory,
          activeMissions: [...stillActive, ...newMissions],
          completedMissions: [...state.completedMissions, ...nowCompleted],
          lastAnalysis: analysis,
          phaseWeek,
          isInitialPhase,
          rewards,
        });
      },

      claimDailyLoginReward: () => {
        const state = get();
        const result = claimDailyLogin(state.rewards);
        if (result) {
          set({ rewards: result });
        }
      },

      refreshMissions: (profile) => {
        const state = get();
        if (!shouldGenerateNewMissions(state.activeMissions)) return;

        const newMissions = generateMissions(
          state.currentNarrativeArcId,
          profile,
          state.activeMissions
        );

        set({
          activeMissions: [...state.activeMissions, ...newMissions],
        });
      },

      processMissionCompletion: (missionId) => {
        const state = get();
        const mission = state.activeMissions.find((m) => m.id === missionId);
        if (!mission || mission.status !== 'completed') return;

        const rewards = claimMissionRewards(state.rewards, mission);

        set({
          activeMissions: state.activeMissions.filter((m) => m.id !== missionId),
          completedMissions: [...state.completedMissions, mission],
          rewards,
        });
      },

      recordActivity: () => {
        const state = get();
        const updatedRewards = updateStreak(state.rewards);
        set({ rewards: updatedRewards });
      },

      resetGamification: () => {
        set(initialState);
      },
    }),
    {
      name: 'fitness-app-gamification',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
