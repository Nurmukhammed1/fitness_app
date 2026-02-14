/**
 * Mission Card — displays a single mission with progress.
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../constants/theme';
import { Mission, MissionDifficulty } from '../types';
import { clamp } from '../utils/mathUtils';

interface MissionCardProps {
  mission: Mission;
  onPress?: (mission: Mission) => void;
}

const DIFFICULTY_COLORS: Record<MissionDifficulty, string> = {
  easy: COLORS.success,
  medium: COLORS.warning,
  hard: COLORS.accent,
  epic: COLORS.primary,
};

const DIFFICULTY_LABELS: Record<MissionDifficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  epic: 'Epic',
};

export function MissionCard({ mission, onPress }: MissionCardProps) {
  const progress = clamp(
    mission.targetValue > 0
      ? (mission.currentValue / mission.targetValue) * 100
      : 0,
    0,
    100
  );
  const isComplete = mission.status === 'completed';
  const diffColor = DIFFICULTY_COLORS[mission.difficulty];

  return (
    <TouchableOpacity
      style={[styles.container, isComplete && styles.containerComplete]}
      onPress={() => onPress?.(mission)}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {mission.title}
          </Text>
          <View style={[styles.diffBadge, { backgroundColor: diffColor + '20' }]}>
            <Text style={[styles.diffText, { color: diffColor }]}>
              {DIFFICULTY_LABELS[mission.difficulty]}
            </Text>
          </View>
        </View>
        <Text style={styles.description} numberOfLines={2}>
          {mission.description}
        </Text>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progress}%`,
                backgroundColor: isComplete ? COLORS.success : COLORS.primary,
              },
            ]}
          />
        </View>
        <View style={styles.progressInfo}>
          <Text style={styles.progressText}>
            {mission.currentValue} / {mission.targetValue}
          </Text>
          <Text style={styles.rewardText}>
            +{mission.xpReward} XP  💰{mission.currencyReward}
          </Text>
        </View>
      </View>

      {isComplete && (
        <View style={styles.completeBanner}>
          <Text style={styles.completeText}>✓ COMPLETED</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
    ...SHADOWS.card,
  },
  containerComplete: {
    borderLeftColor: COLORS.success,
    opacity: 0.8,
  },
  header: {
    marginBottom: SPACING.sm,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    flex: 1,
  },
  diffBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
    marginLeft: SPACING.sm,
  },
  diffText: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },
  progressSection: {
    marginTop: SPACING.xs,
  },
  progressBar: {
    height: 6,
    backgroundColor: COLORS.xpBarBg,
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: BORDER_RADIUS.full,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
  },
  progressText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
  },
  rewardText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
  },
  completeBanner: {
    marginTop: SPACING.sm,
    alignItems: 'center',
  },
  completeText: {
    color: COLORS.success,
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
});
