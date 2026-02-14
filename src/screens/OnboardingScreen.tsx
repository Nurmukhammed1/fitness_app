/**
 * Onboarding Screen — collects user profile info to set baseline parameters.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { TrainingExperience, FitnessObjective } from '../types';
import { useUserStore } from '../stores/useUserStore';

const EXPERIENCE_OPTIONS: { value: TrainingExperience; label: string; desc: string }[] = [
  { value: 'beginner', label: 'Beginner', desc: 'Less than 1 year of consistent training' },
  { value: 'intermediate', label: 'Intermediate', desc: '1-3 years of consistent training' },
  { value: 'advanced', label: 'Advanced', desc: '3+ years of serious training' },
];

const OBJECTIVE_OPTIONS: { value: FitnessObjective; label: string; icon: string }[] = [
  { value: 'strength', label: 'Strength', icon: '🏋️' },
  { value: 'hypertrophy', label: 'Muscle Growth', icon: '💪' },
  { value: 'endurance', label: 'Endurance', icon: '🏃' },
  { value: 'weight_loss', label: 'Weight Loss', icon: '⚖️' },
  { value: 'general_fitness', label: 'General Fitness', icon: '🎯' },
];

const SESSION_OPTIONS = [2, 3, 4, 5, 6];

export function OnboardingScreen() {
  const completeOnboarding = useUserStore((s) => s.completeOnboarding);

  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [experience, setExperience] = useState<TrainingExperience | null>(null);
  const [objective, setObjective] = useState<FitnessObjective | null>(null);
  const [weeklyTarget, setWeeklyTarget] = useState(3);

  const canAdvance = (): boolean => {
    switch (step) {
      case 0: return name.trim().length >= 2;
      case 1: return experience !== null;
      case 2: return objective !== null;
      case 3: return true;
      default: return false;
    }
  };

  const handleComplete = () => {
    if (!experience || !objective) return;
    completeOnboarding({
      name: name.trim(),
      trainingExperience: experience,
      primaryObjective: objective,
      weeklySessionTarget: weeklyTarget,
    });
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      handleComplete();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        {/* Step indicator */}
        <View style={styles.stepIndicator}>
          {[0, 1, 2, 3].map((i) => (
            <View
              key={i}
              style={[
                styles.stepDot,
                i <= step && styles.stepDotActive,
              ]}
            />
          ))}
        </View>

        {/* Step 0: Name */}
        {step === 0 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>What should we call you?</Text>
            <Text style={styles.stepSubtitle}>
              This is your training identity.
            </Text>
            <TextInput
              style={styles.nameInput}
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              placeholderTextColor={COLORS.textMuted}
              autoFocus
              maxLength={30}
            />
          </View>
        )}

        {/* Step 1: Experience */}
        {step === 1 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Training Experience</Text>
            <Text style={styles.stepSubtitle}>
              This calibrates mission difficulty — not judgement.
            </Text>
            {EXPERIENCE_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[
                  styles.optionCard,
                  experience === opt.value && styles.optionCardSelected,
                ]}
                onPress={() => setExperience(opt.value)}
              >
                <Text style={styles.optionLabel}>{opt.label}</Text>
                <Text style={styles.optionDesc}>{opt.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Step 2: Objective */}
        {step === 2 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Primary Objective</Text>
            <Text style={styles.stepSubtitle}>
              What drives your training?
            </Text>
            <View style={styles.objectiveGrid}>
              {OBJECTIVE_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    styles.objectiveCard,
                    objective === opt.value && styles.objectiveCardSelected,
                  ]}
                  onPress={() => setObjective(opt.value)}
                >
                  <Text style={styles.objectiveIcon}>{opt.icon}</Text>
                  <Text style={styles.objectiveLabel}>{opt.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Step 3: Weekly Target */}
        {step === 3 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Weekly Sessions</Text>
            <Text style={styles.stepSubtitle}>
              How many workouts do you aim for per week?
            </Text>
            <View style={styles.sessionRow}>
              {SESSION_OPTIONS.map((n) => (
                <TouchableOpacity
                  key={n}
                  style={[
                    styles.sessionBtn,
                    weeklyTarget === n && styles.sessionBtnSelected,
                  ]}
                  onPress={() => setWeeklyTarget(n)}
                >
                  <Text
                    style={[
                      styles.sessionText,
                      weeklyTarget === n && styles.sessionTextSelected,
                    ]}
                  >
                    {n}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.sessionHint}>
              {weeklyTarget} sessions/week — you can always adjust this later.
            </Text>
          </View>
        )}

        {/* Navigation */}
        <View style={styles.navRow}>
          {step > 0 && (
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => setStep(step - 1)}
            >
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.nextBtn, !canAdvance() && styles.nextBtnDisabled]}
            onPress={handleNext}
            disabled={!canAdvance()}
          >
            <Text style={styles.nextText}>
              {step === 3 ? 'Start Training' : 'Next'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xxl * 2,
    paddingBottom: SPACING.xxl,
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xxl,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.surfaceLight,
  },
  stepDotActive: {
    backgroundColor: COLORS.primary,
    width: 24,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xxl,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  stepSubtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.body,
    marginBottom: SPACING.xl,
    lineHeight: 24,
  },
  nameInput: {
    backgroundColor: COLORS.surface,
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.xl,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '15',
  },
  optionLabel: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  optionDesc: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },
  objectiveGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  objectiveCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    width: '47%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  objectiveCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '15',
  },
  objectiveIcon: {
    fontSize: 32,
    marginBottom: SPACING.sm,
  },
  objectiveLabel: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.md,
    fontWeight: '600',
  },
  sessionRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  sessionBtn: {
    width: 52,
    height: 52,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sessionBtnSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  sessionText: {
    color: COLORS.textPrimary,
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
  },
  sessionTextSelected: {
    color: COLORS.white,
  },
  sessionHint: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm,
    textAlign: 'center',
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  backBtn: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  backText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.body,
    fontWeight: '600',
  },
  nextBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: BORDER_RADIUS.md,
    minWidth: 140,
    alignItems: 'center',
  },
  nextBtnDisabled: {
    opacity: 0.4,
  },
  nextText: {
    color: COLORS.white,
    fontSize: FONT_SIZES.body,
    fontWeight: '700',
  },
});
