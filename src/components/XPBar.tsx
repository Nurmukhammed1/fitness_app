/**
 * XP Progress Bar — shows level, XP, and progress to next level.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { RewardState } from '../types';
import { levelProgressPercent } from '../engine/rewardEngine';

interface XPBarProps {
  rewards: RewardState;
}

export function XPBar({ rewards }: XPBarProps) {
  const progress = levelProgressPercent(rewards);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.levelText}>LVL {rewards.level}</Text>
        <Text style={styles.xpText}>
          {rewards.currentLevelXP} / {rewards.xpToNextLevel} XP
        </Text>
      </View>
      <View style={styles.barBackground}>
        <View style={[styles.barFill, { width: `${progress}%` }]} />
      </View>
      <View style={styles.footer}>
        <Text style={styles.totalXP}>{rewards.totalXP} Total XP</Text>
        <Text style={styles.currency}>💰 {rewards.currency}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  levelText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
  },
  xpText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },
  barBackground: {
    height: 8,
    backgroundColor: COLORS.xpBarBg,
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: COLORS.xpBar,
    borderRadius: BORDER_RADIUS.full,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
  },
  totalXP: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
  },
  currency: {
    color: COLORS.warning,
    fontSize: FONT_SIZES.xs,
  },
});
