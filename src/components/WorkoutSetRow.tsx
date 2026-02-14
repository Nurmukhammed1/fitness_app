/**
 * Workout Set Row — editable row for a single set within the workout logger.
 */

import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { WorkoutSet } from '../types';

interface WorkoutSetRowProps {
  set: WorkoutSet;
  index: number;
  onUpdate: (updates: Partial<WorkoutSet>) => void;
  onRemove: () => void;
}

export function WorkoutSetRow({ set, index, onUpdate, onRemove }: WorkoutSetRowProps) {
  return (
    <View style={[styles.container, set.isWarmup && styles.warmupContainer]}>
      <Text style={styles.setNumber}>{index + 1}</Text>

      {set.isWarmup && <Text style={styles.warmupBadge}>W</Text>}

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>kg</Text>
        <TextInput
          style={styles.input}
          value={set.weight > 0 ? String(set.weight) : ''}
          onChangeText={(text) => onUpdate({ weight: Number(text) || 0 })}
          keyboardType="numeric"
          placeholder="0"
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>reps</Text>
        <TextInput
          style={styles.input}
          value={set.reps > 0 ? String(set.reps) : ''}
          onChangeText={(text) => onUpdate({ reps: Number(text) || 0 })}
          keyboardType="numeric"
          placeholder="0"
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>RPE</Text>
        <TextInput
          style={[styles.input, styles.rpeInput]}
          value={set.rpe ? String(set.rpe) : ''}
          onChangeText={(text) => {
            const val = Number(text) || undefined;
            onUpdate({ rpe: val && val >= 1 && val <= 10 ? val : undefined });
          }}
          keyboardType="numeric"
          placeholder="-"
          placeholderTextColor={COLORS.textMuted}
        />
      </View>

      <TouchableOpacity style={styles.removeBtn} onPress={onRemove}>
        <Text style={styles.removeText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.xs,
  },
  warmupContainer: {
    opacity: 0.6,
  },
  setNumber: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm,
    width: 20,
    textAlign: 'center',
    fontWeight: '600',
  },
  warmupBadge: {
    color: COLORS.warning,
    fontSize: FONT_SIZES.xs,
    fontWeight: '700',
    marginRight: SPACING.xs,
  },
  inputGroup: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: SPACING.xs,
  },
  inputLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
    marginBottom: 2,
  },
  input: {
    backgroundColor: COLORS.surfaceLight,
    color: COLORS.textPrimary,
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    textAlign: 'center',
    fontSize: FONT_SIZES.body,
    width: '100%',
    minWidth: 50,
  },
  rpeInput: {
    minWidth: 40,
  },
  removeBtn: {
    padding: SPACING.xs,
    marginLeft: SPACING.xs,
  },
  removeText: {
    color: COLORS.error,
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
  },
});
