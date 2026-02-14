/**
 * Design tokens for the fitness app.
 * Dark-themed with vibrant accent colors per narrative arc.
 */
export const COLORS = {
  // Base palette
  background: '#0F0F14',
  surface: '#1A1A24',
  surfaceLight: '#252534',
  card: '#1E1E2C',
  border: '#2A2A3A',

  // Text
  textPrimary: '#EAEAF0',
  textSecondary: '#9090A8',
  textMuted: '#5A5A72',

  // Accents
  primary: '#6C5CE7',       // purple — main brand
  primaryLight: '#8B7CF6',
  secondary: '#00CEC9',     // teal
  accent: '#FD79A8',        // pink

  // Narrative Arc colors
  arcProgression: '#00B894',    // green — Strength Ascension
  arcPlateau: '#FDCB6E',        // gold — Forge Resilience
  arcDisruption: '#74B9FF',     // blue — Re-entry Protocol
  arcInitial: '#A29BFE',        // lavender — Data Collection

  // Status
  success: '#00B894',
  warning: '#FDCB6E',
  error: '#E17055',
  info: '#74B9FF',

  // XP bar
  xpBar: '#6C5CE7',
  xpBarBg: '#2A2A3A',

  // Misc
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(0, 0, 0, 0.6)',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const FONT_SIZES = {
  xs: 10,
  sm: 12,
  md: 14,
  body: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  title: 34,
} as const;

export const BORDER_RADIUS = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const SHADOWS = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  elevated: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
} as const;
