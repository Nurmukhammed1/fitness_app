/**
 * Workout Logger Screen — primary data input for logging exercises, sets, reps, weight.
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../constants/theme';
import { EXERCISES } from '../constants/exercises';
import { useWorkoutStore } from '../stores/useWorkoutStore';
import { useGamificationStore } from '../stores/useGamificationStore';
import { useUserStore } from '../stores/useUserStore';
import { WorkoutSetRow } from '../components/WorkoutSetRow';
import { Exercise } from '../types';

export function WorkoutLoggerScreen() {
  const navigation = useNavigation<any>();
  const profile = useUserStore((s) => s.profile);
  const sessions = useWorkoutStore((s) => s.sessions);
  const {
    currentSession,
    startSession,
    endSession,
    discardSession,
    addExercise,
    removeExercise,
    updateExerciseNotes,
    addSet,
    updateSet,
    removeSet,
  } = useWorkoutStore();
  const { runEngineAnalysis, recordActivity } = useGamificationStore();

  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sessionNotes, setSessionNotes] = useState('');

  // Start a new session if none exists
  const handleStartSession = () => {
    startSession();
  };

  // Finish and save the session
  const handleFinishSession = () => {
    if (!currentSession || currentSession.exercises.length === 0) {
      Alert.alert('Empty Workout', 'Add at least one exercise before finishing.');
      return;
    }

    endSession(sessionNotes || undefined);
    recordActivity();

    // Re-run engine analysis with updated sessions
    if (profile) {
      // Get fresh sessions after ending (includes the just-completed one)
      setTimeout(() => {
        const updatedSessions = useWorkoutStore.getState().sessions;
        runEngineAnalysis(updatedSessions, profile);
      }, 100);
    }

    navigation.goBack();
  };

  const handleDiscard = () => {
    Alert.alert(
      'Discard Workout',
      'Are you sure? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => {
            discardSession();
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleAddExercise = (exercise: Exercise) => {
    addExercise(exercise.id, exercise.name);
    setShowExercisePicker(false);
    setSearchQuery('');
  };

  const handleAddSet = (loggedExerciseId: string) => {
    addSet(loggedExerciseId, {
      reps: 0,
      weight: 0,
      isWarmup: false,
    });
  };

  // Filter exercises for the picker
  const filteredExercises = EXERCISES.filter((e) =>
    e.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ── No active session → show start button ──

  if (!currentSession) {
    return (
      <View style={styles.emptyScreen}>
        <Text style={styles.emptyIcon}>🏋️</Text>
        <Text style={styles.emptyTitle}>Ready to Train?</Text>
        <Text style={styles.emptySubtitle}>
          Start a workout session to begin logging.
        </Text>
        <TouchableOpacity style={styles.startBtn} onPress={handleStartSession}>
          <Text style={styles.startBtnText}>Start Workout</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Exercise Picker Modal ──

  if (showExercisePicker) {
    return (
      <View style={styles.screen}>
        <View style={styles.pickerHeader}>
          <Text style={styles.pickerTitle}>Add Exercise</Text>
          <TouchableOpacity onPress={() => setShowExercisePicker(false)}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search exercises..."
          placeholderTextColor={COLORS.textMuted}
          autoFocus
        />
        <FlatList
          data={filteredExercises}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.exercisePickerItem}
              onPress={() => handleAddExercise(item)}
            >
              <View>
                <Text style={styles.exercisePickerName}>{item.name}</Text>
                <Text style={styles.exercisePickerMeta}>
                  {item.category} · {item.primaryMuscle}
                </Text>
              </View>
              {item.isCompound && (
                <View style={styles.compoundBadge}>
                  <Text style={styles.compoundText}>C</Text>
                </View>
              )}
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.pickerList}
        />
      </View>
    );
  }

  // ── Active Session ──

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.sessionContainer}>
      {/* Session header */}
      <View style={styles.sessionHeader}>
        <Text style={styles.sessionTitle}>🏋️ Active Workout</Text>
        <Text style={styles.sessionDate}>{currentSession.date}</Text>
      </View>

      {/* Logged exercises */}
      {currentSession.exercises.map((loggedEx) => (
        <View key={loggedEx.id} style={styles.exerciseBlock}>
          <View style={styles.exerciseHeader}>
            <Text style={styles.exerciseName}>{loggedEx.exerciseName}</Text>
            <TouchableOpacity onPress={() => removeExercise(loggedEx.id)}>
              <Text style={styles.removeExText}>Remove</Text>
            </TouchableOpacity>
          </View>

          {/* Sets */}
          {loggedEx.sets.length > 0 && (
            <View style={styles.setsContainer}>
              {loggedEx.sets.map((set, idx) => (
                <WorkoutSetRow
                  key={set.id}
                  set={set}
                  index={idx}
                  onUpdate={(updates) => updateSet(loggedEx.id, set.id, updates)}
                  onRemove={() => removeSet(loggedEx.id, set.id)}
                />
              ))}
            </View>
          )}

          <TouchableOpacity
            style={styles.addSetBtn}
            onPress={() => handleAddSet(loggedEx.id)}
          >
            <Text style={styles.addSetText}>+ Add Set</Text>
          </TouchableOpacity>

          {/* Exercise notes */}
          <TextInput
            style={styles.exerciseNotesInput}
            value={loggedEx.notes ?? ''}
            onChangeText={(text) => updateExerciseNotes(loggedEx.id, text)}
            placeholder="Notes (technique, cues...)"
            placeholderTextColor={COLORS.textMuted}
            multiline
          />
        </View>
      ))}

      {/* Add exercise button */}
      <TouchableOpacity
        style={styles.addExerciseBtn}
        onPress={() => setShowExercisePicker(true)}
      >
        <Text style={styles.addExerciseText}>+ Add Exercise</Text>
      </TouchableOpacity>

      {/* Session notes */}
      <TextInput
        style={styles.sessionNotesInput}
        value={sessionNotes}
        onChangeText={setSessionNotes}
        placeholder="Session notes (optional)"
        placeholderTextColor={COLORS.textMuted}
        multiline
      />

      {/* Action buttons */}
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.discardBtn} onPress={handleDiscard}>
          <Text style={styles.discardText}>Discard</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.finishBtn} onPress={handleFinishSession}>
          <Text style={styles.finishText}>Finish Workout</Text>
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
  emptyScreen: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  emptySubtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.body,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  startBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xxl,
    borderRadius: BORDER_RADIUS.md,
  },
  startBtnText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
  },

  // Session
  sessionContainer: {
    padding: SPACING.md,
    paddingTop: SPACING.xxl + SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  sessionTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
  },
  sessionDate: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },

  // Exercise blocks
  exerciseBlock: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  exerciseName: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    flex: 1,
  },
  removeExText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.sm,
  },
  setsContainer: {
    marginBottom: SPACING.xs,
  },
  addSetBtn: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  addSetText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  exerciseNotesInput: {
    backgroundColor: COLORS.surface,
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    minHeight: 36,
  },

  // Add Exercise
  addExerciseBtn: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  addExerciseText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
  },

  // Session notes
  sessionNotesInput: {
    backgroundColor: COLORS.card,
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    minHeight: 60,
    marginBottom: SPACING.lg,
  },

  // Actions
  actionRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  discardBtn: {
    flex: 1,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
  },
  discardText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
  },
  finishBtn: {
    flex: 2,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.success,
  },
  finishText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
  },

  // Exercise Picker
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xxl + SPACING.md,
    paddingBottom: SPACING.sm,
  },
  pickerTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xl,
    fontWeight: '700',
  },
  cancelText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
  },
  searchInput: {
    backgroundColor: COLORS.surface,
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.body,
    padding: SPACING.md,
    marginHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
  },
  pickerList: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  exercisePickerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  exercisePickerName: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.body,
    fontWeight: '500',
  },
  exercisePickerMeta: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm,
    marginTop: 2,
  },
  compoundBadge: {
    backgroundColor: COLORS.primary + '30',
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
  },
  compoundText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
  },
});
