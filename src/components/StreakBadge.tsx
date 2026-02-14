/**
 * Streak Badge — compact display of current training streak.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';

interface StreakBadgeProps {
  currentStreak: number;
  longestStreak: number;
}

export function StreakBadge({ currentStreak, longestStreak }: StreakBadgeProps) {
  const isHot = currentStreak >= 3;
  const isFire = currentStreak >= 7;

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>
        {isFire ? '🔥' : isHot ? '⚡' : '📅'}
      </Text>
      <View>
        <Text style={[styles.streak, isFire && styles.fireStreak]}>
          {currentStreak} day{currentStreak !== 1 ? 's' : ''}
        </Text>
        <Text style={styles.best}>Best: {longestStreak}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  icon: {
    fontSize: FONT_SIZES.xl,
  },
  streak: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
  },
  fireStreak: {
    color: COLORS.warning,
  },
  best: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
  },
});
