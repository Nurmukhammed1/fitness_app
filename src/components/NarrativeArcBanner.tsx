/**
 * Narrative Arc Banner — displays the current story arc with flavor text.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../constants/theme';
import { NarrativeArcId } from '../types';
import { getNarrativeArc, getFlavorText } from '../engine/narrativeEngine';

interface NarrativeArcBannerProps {
  arcId: NarrativeArcId;
}

const ARC_COLORS: Record<NarrativeArcId, string> = {
  data_collection: COLORS.arcInitial,
  strength_ascension: COLORS.arcProgression,
  forge_resilience: COLORS.arcPlateau,
  reentry_protocol: COLORS.arcDisruption,
  none: COLORS.textMuted,
};

export function NarrativeArcBanner({ arcId }: NarrativeArcBannerProps) {
  const arc = getNarrativeArc(arcId);
  const flavorText = getFlavorText(arcId);
  const accentColor = ARC_COLORS[arcId];

  if (!arc) return null;

  return (
    <View style={[styles.container, { borderColor: accentColor }]}>
      <View style={styles.header}>
        <Text style={styles.icon}>{arc.icon}</Text>
        <Text style={[styles.title, { color: accentColor }]}>{arc.title}</Text>
      </View>
      <Text style={styles.description}>{arc.description}</Text>
      {flavorText ? (
        <Text style={[styles.flavorText, { color: accentColor }]}>
          "{flavorText}"
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    ...SHADOWS.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  icon: {
    fontSize: FONT_SIZES.xl,
    marginRight: SPACING.sm,
  },
  title: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '700',
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    marginBottom: SPACING.sm,
    lineHeight: 20,
  },
  flavorText: {
    fontSize: FONT_SIZES.sm,
    fontStyle: 'italic',
    lineHeight: 20,
  },
});
