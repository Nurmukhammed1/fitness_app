/**
 * Profile Screen — user info, stats, settings, and progression analysis.
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../constants/theme';
import { useUserStore } from '../stores/useUserStore';
import { useWorkoutStore } from '../stores/useWorkoutStore';
import { useGamificationStore } from '../stores/useGamificationStore';
import { XPBar } from '../components/XPBar';

const EXPERIENCE_LABELS = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

const OBJECTIVE_LABELS = {
  strength: 'Strength',
  hypertrophy: 'Muscle Growth',
  endurance: 'Endurance',
  weight_loss: 'Weight Loss',
  general_fitness: 'General Fitness',
};

export function ProfileScreen() {
  const { profile, resetProfile } = useUserStore();
  const sessions = useWorkoutStore((s) => s.sessions);
  const { rewards, lastAnalysis, completedMissions, resetGamification } =
    useGamificationStore();

  const completedSessions = sessions.filter((s) => s.completed);
  const totalVolume = completedSessions.reduce((sum, s) => sum + s.totalVolume, 0);

  const handleReset = () => {
    Alert.alert(
      'Reset All Data',
      'This will erase your profile, workouts, and all progress. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Everything',
          style: 'destructive',
          onPress: () => {
            resetProfile();
            resetGamification();
          },
        },
      ]
    );
  };

  if (!profile) return null;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {profile.name.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.meta}>
          {EXPERIENCE_LABELS[profile.trainingExperience]} ·{' '}
          {OBJECTIVE_LABELS[profile.primaryObjective]}
        </Text>
        <Text style={styles.meta}>
          Target: {profile.weeklySessionTarget} sessions/week
        </Text>
      </View>

      {/* XP */}
      <XPBar rewards={rewards} />

      {/* Lifetime Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Lifetime Stats</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{completedSessions.length}</Text>
            <Text style={styles.statLabel}>Workouts</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {totalVolume > 1000
                ? `${(totalVolume / 1000).toFixed(0)}k`
                : totalVolume.toFixed(0)}
            </Text>
            <Text style={styles.statLabel}>Total Volume (kg)</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{rewards.longestStreak}</Text>
            <Text style={styles.statLabel}>Best Streak</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{completedMissions.length}</Text>
            <Text style={styles.statLabel}>Missions Done</Text>
          </View>
        </View>
      </View>

      {/* Current Analysis */}
      {lastAnalysis && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current Analysis</Text>
          <View style={styles.analysisCard}>
            <View style={styles.analysisRow}>
              <Text style={styles.analysisLabel}>State</Text>
              <Text style={styles.analysisValue}>
                {lastAnalysis.state.charAt(0).toUpperCase() + lastAnalysis.state.slice(1)}
              </Text>
            </View>
            <View style={styles.analysisRow}>
              <Text style={styles.analysisLabel}>Consistency</Text>
              <Text style={styles.analysisValue}>
                {Math.round(lastAnalysis.consistencyScore * 100)}%
              </Text>
            </View>
            <View style={styles.analysisRow}>
              <Text style={styles.analysisLabel}>Weight Trend</Text>
              <Text
                style={[
                  styles.analysisValue,
                  {
                    color:
                      lastAnalysis.overallWeightChange > 0
                        ? COLORS.success
                        : lastAnalysis.overallWeightChange < 0
                        ? COLORS.error
                        : COLORS.textSecondary,
                  },
                ]}
              >
                {lastAnalysis.overallWeightChange > 0 ? '+' : ''}
                {lastAnalysis.overallWeightChange.toFixed(1)}%
              </Text>
            </View>
            <View style={styles.analysisRow}>
              <Text style={styles.analysisLabel}>Volume Trend</Text>
              <Text
                style={[
                  styles.analysisValue,
                  {
                    color:
                      lastAnalysis.overallVolumeChange > 0
                        ? COLORS.success
                        : lastAnalysis.overallVolumeChange < 0
                        ? COLORS.error
                        : COLORS.textSecondary,
                  },
                ]}
              >
                {lastAnalysis.overallVolumeChange > 0 ? '+' : ''}
                {lastAnalysis.overallVolumeChange.toFixed(1)}%
              </Text>
            </View>
            <View style={styles.analysisRow}>
              <Text style={styles.analysisLabel}>Confidence</Text>
              <Text style={styles.analysisValue}>
                {Math.round(lastAnalysis.confidence * 100)}%
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Danger Zone */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
          <Text style={styles.resetText}>Reset All Data</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    paddingBottom: SPACING.xxl,
    paddingTop: SPACING.xxl + SPACING.lg,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.title,
    fontWeight: '700',
  },
  name: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
  },
  meta: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    marginTop: SPACING.xs,
  },
  section: {
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.lg,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  statCard: {
    width: '47%',
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  statValue: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
  },
  statLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  analysisCard: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    ...SHADOWS.card,
  },
  analysisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  analysisLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
  },
  analysisValue: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  resetBtn: {
    backgroundColor: COLORS.error + '15',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.error + '30',
    marginTop: SPACING.lg,
  },
  resetText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
  },
});
