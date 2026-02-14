/**
 * Reward Engine — XP, Leveling, Streaks, and Currency
 *
 * Handles all reward calculations with deterministic formulas.
 * No randomness, no ML.
 */

import { RewardState, Mission } from '../types';
import {
  xpRequiredForLevel,
  streakMultiplier,
  DAILY_LOGIN_XP,
  DAILY_LOGIN_CURRENCY,
} from '../constants/gamification';
import { today, isSameDay, isYesterday } from '../utils/dateUtils';

// ─── Public API ────────────────────────────────────────────────────

/**
 * Process XP gain: add XP, handle level-ups, return updated state.
 */
export function addXP(state: RewardState, rawXP: number): RewardState {
  const multiplier = streakMultiplier(state.currentStreak);
  const xpGained = Math.round(rawXP * multiplier);
  let newState = { ...state };

  newState.totalXP += xpGained;
  newState.currentLevelXP += xpGained;

  // Process level-ups (could be multiple)
  while (newState.currentLevelXP >= newState.xpToNextLevel) {
    newState.currentLevelXP -= newState.xpToNextLevel;
    newState.level += 1;
    newState.xpToNextLevel = xpRequiredForLevel(newState.level + 1);
  }

  return newState;
}

/**
 * Add currency to the reward state.
 */
export function addCurrency(state: RewardState, amount: number): RewardState {
  return { ...state, currency: state.currency + amount };
}

/**
 * Process rewards from a completed mission.
 */
export function claimMissionRewards(
  state: RewardState,
  mission: Mission
): RewardState {
  let newState = addXP(state, mission.xpReward);
  newState = addCurrency(newState, mission.currencyReward);
  return newState;
}

/**
 * Process the daily login bonus.
 * Returns null if already claimed today.
 */
export function claimDailyLogin(state: RewardState): RewardState | null {
  const currentDate = today();

  // Already claimed today
  if (state.dailyLoginLastClaimed && isSameDay(state.dailyLoginLastClaimed, currentDate)) {
    return null;
  }

  let newState = addXP(state, DAILY_LOGIN_XP);
  newState = addCurrency(newState, DAILY_LOGIN_CURRENCY);
  newState.dailyLoginClaimed = true;
  newState.dailyLoginLastClaimed = currentDate;

  return newState;
}

/**
 * Update the streak based on session activity.
 *
 * Rules:
 * - If last activity was yesterday → increment streak
 * - If last activity was today → no change
 * - If last activity was >1 day ago → reset streak to 1
 * - If no prior activity → start streak at 1
 */
export function updateStreak(state: RewardState, activityDate?: string): RewardState {
  const currentDate = activityDate ?? today();
  const newState = { ...state };

  if (!state.lastActivityDate) {
    // First ever activity
    newState.currentStreak = 1;
    newState.longestStreak = 1;
    newState.lastActivityDate = currentDate;
    return newState;
  }

  if (isSameDay(state.lastActivityDate, currentDate)) {
    // Already logged today — no streak change
    return newState;
  }

  if (isYesterday(state.lastActivityDate, currentDate)) {
    // Consecutive day — extend streak
    newState.currentStreak = state.currentStreak + 1;
  } else {
    // Gap — reset streak
    newState.currentStreak = 1;
  }

  newState.longestStreak = Math.max(newState.longestStreak, newState.currentStreak);
  newState.lastActivityDate = currentDate;

  return newState;
}

/**
 * Create the initial reward state for a new user.
 */
export function createInitialRewardState(): RewardState {
  return {
    totalXP: 0,
    level: 1,
    currentLevelXP: 0,
    xpToNextLevel: xpRequiredForLevel(2),
    currency: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastActivityDate: today(),
    dailyLoginClaimed: false,
  };
}

/**
 * Calculate the XP progress percentage for the current level (0-100).
 */
export function levelProgressPercent(state: RewardState): number {
  if (state.xpToNextLevel === 0) return 100;
  return Math.round((state.currentLevelXP / state.xpToNextLevel) * 100);
}
