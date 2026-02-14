/**
 * Math utilities for the rule-based engine.
 * Pure, deterministic functions — no ML, no randomness.
 */

/**
 * Calculate percentage change from old to new value.
 * Returns 0 if oldValue is 0 to avoid division by zero.
 */
export function percentChange(oldValue: number, newValue: number): number {
  if (oldValue === 0) return newValue > 0 ? 100 : 0;
  return ((newValue - oldValue) / oldValue) * 100;
}

/**
 * Simple linear trend slope from an array of numeric values.
 * Uses least-squares regression. Positive slope = upward trend.
 * Returns 0 for arrays with fewer than 2 points.
 */
export function linearTrendSlope(values: number[]): number {
  const n = values.length;
  if (n < 2) return 0;

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;

  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += values[i];
    sumXY += i * values[i];
    sumX2 += i * i;
  }

  const denominator = n * sumX2 - sumX * sumX;
  if (denominator === 0) return 0;

  return (n * sumXY - sumX * sumY) / denominator;
}

/**
 * Calculate the coefficient of variation (CV) for a dataset.
 * CV = (stdDev / mean) * 100
 * Low CV (< 2%) indicates a plateau.
 */
export function coefficientOfVariation(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  if (mean === 0) return 0;
  const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  return (stdDev / mean) * 100;
}

/**
 * Compute moving average for an array with a given window size.
 */
export function movingAverage(values: number[], windowSize: number): number[] {
  if (values.length < windowSize) return [average(values)];
  const result: number[] = [];
  for (let i = 0; i <= values.length - windowSize; i++) {
    const window = values.slice(i, i + windowSize);
    result.push(average(window));
  }
  return result;
}

/** Simple average */
export function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/** Clamp a number between min and max */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Calculate total volume for a set of working sets.
 * Volume = Σ (reps × weight) for each set (excluding warmup).
 */
export function calculateVolume(sets: Array<{ reps: number; weight: number; isWarmup: boolean }>): number {
  return sets
    .filter((s) => !s.isWarmup)
    .reduce((total, s) => total + s.reps * s.weight, 0);
}

/**
 * Get the max working weight from a set of sets (excluding warmup).
 */
export function maxWorkingWeight(sets: Array<{ weight: number; isWarmup: boolean }>): number {
  const workingSets = sets.filter((s) => !s.isWarmup);
  if (workingSets.length === 0) return 0;
  return Math.max(...workingSets.map((s) => s.weight));
}
