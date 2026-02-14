/**
 * Dashboard Screen — home view with narrative arc, XP, streak, and quick actions.
 */

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../constants/theme';
import { useUserStore } from '../stores/useUserStore';
import { useWorkoutStore } from '../stores/useWorkoutStore';
import { useGamificationStore } from '../stores/useGamificationStore';
import { XPBar } from '../components/XPBar';
import { StreakBadge } from '../components/StreakBadge';
import { NarrativeArcBanner } from '../components/NarrativeArcBanner';
import { MissionCard } from '../components/MissionCard';

export function DashboardScreen() {
  const navigation = useNavigation<any>();
  const profile = useUserStore((s) => s.profile);
  const sessions = useWorkoutStore((s) => s.sessions);
  const totalSessions = useWorkoutStore((s) => s.getTotalSessionCount());

  const {
    currentNarrativeArcId,
    activeMissions,
    rewards,
    isInitialPhase,
    phaseWeek,
    lastAnalysis,
    runEngineAnalysis,
    claimDailyLoginReward,
  } = useGamificationStore();

  const [refreshing, setRefreshing] = React.useState(false);

  // Run engine analysis on mount and after refresh
  useEffect(() => {
    if (profile) {
      runEngineAnalysis(sessions, profile);
      claimDailyLoginReward();
    }
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    if (profile) {
      runEngineAnalysis(sessions, profile);
    }
    setRefreshing(false);
  };

  const currentMissions = activeMissions.filter((m) => m.status === 'active').slice(0, 3);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={COLORS.primary}
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Welcome back, {profile?.name ?? 'Athlete'}
          </Text>
          <Text style={styles.subgreeting}>
            {isInitialPhase
              ? `Week ${phaseWeek + 1} — Building your baseline`
              : `Week ${phaseWeek} — ${lastAnalysis?.state ?? 'Analyzing'}...`}
          </Text>
        </View>
        <StreakBadge
          currentStreak={rewards.currentStreak}
          longestStreak={rewards.longestStreak}
        />
      </View>

      {/* XP Bar */}
      <XPBar rewards={rewards} />

      {/* Narrative Arc Banner */}
      <View style={styles.section}>
        <NarrativeArcBanner arcId={currentNarrativeArcId} />
      </View>

      {/* Quick Start Workout */}
      <TouchableOpacity
        style={styles.startWorkoutBtn}
        onPress={() => navigation.navigate('WorkoutLogger')}
        activeOpacity={0.8}
      >
        <Text style={styles.startWorkoutIcon}>🏋️</Text>
        <View>
          <Text style={styles.startWorkoutTitle}>Start Workout</Text>
          <Text style={styles.startWorkoutSub}>
            {totalSessions} total sessions logged
          </Text>
        </View>
      </TouchableOpacity>

      {/* Active Missions Preview */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Missions</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Missions')}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>

        {currentMissions.length > 0 ? (
          currentMissions.map((mission) => (
            <MissionCard
              key={mission.id}
              mission={mission}
              onPress={() => navigation.navigate('Missions')}
            />
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              {isInitialPhase
                ? 'Complete your first workouts to unlock missions!'
                : 'All caught up! New missions coming soon.'}
            </Text>
          </View>
        )}
      </View>

      {/* Stats Quick View */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{totalSessions}</Text>
          <Text style={styles.statLabel}>Workouts</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{rewards.level}</Text>
          <Text style={styles.statLabel}>Level</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {activeMissions.filter((m) => m.status === 'completed').length}
          </Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xxl + SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  greeting: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
  },
  subgreeting: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    marginTop: SPACING.xs,
  },
  section: {
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
  },
  seeAll: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  startWorkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    marginHorizontal: SPACING.md,
    marginTop: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    gap: SPACING.md,
    ...SHADOWS.elevated,
  },
  startWorkoutIcon: {
    fontSize: 36,
  },
  startWorkoutTitle: {
    color: COLORS.white,
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
  },
  startWorkoutSub: {
    color: COLORS.white,
    fontSize: FONT_SIZES.sm,
    opacity: 0.8,
  },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.lg,
  },
  statCard: {
    flex: 1,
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
  },
});
