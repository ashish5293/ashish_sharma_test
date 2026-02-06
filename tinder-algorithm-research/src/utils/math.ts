/**
 * Mathematical Utility Functions
 *
 * Statistical and mathematical helpers used throughout the
 * research framework for scoring, analysis, and modeling.
 */

/**
 * Clamp a value between min and max bounds
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Linear interpolation between two values
 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

/**
 * Inverse linear interpolation - find t given value between a and b
 */
export function inverseLerp(a: number, b: number, value: number): number {
  if (a === b) return 0;
  return clamp((value - a) / (b - a), 0, 1);
}

/**
 * Map a value from one range to another
 */
export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  const t = inverseLerp(inMin, inMax, value);
  return lerp(outMin, outMax, t);
}

/**
 * Calculate weighted average from values and weights
 */
export function weightedAverage(values: number[], weights: number[]): number {
  if (values.length !== weights.length || values.length === 0) {
    throw new Error('Values and weights must be non-empty arrays of equal length');
  }
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  if (totalWeight === 0) return 0;
  const weightedSum = values.reduce((sum, v, i) => sum + v * weights[i], 0);
  return weightedSum / totalWeight;
}

/**
 * Calculate mean of an array
 */
export function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

/**
 * Calculate standard deviation
 */
export function standardDeviation(values: number[]): number {
  if (values.length < 2) return 0;
  const avg = mean(values);
  const squareDiffs = values.map(v => Math.pow(v - avg, 2));
  return Math.sqrt(mean(squareDiffs));
}

/**
 * Calculate coefficient of variation (consistency measure)
 * Lower CV = more consistent
 */
export function coefficientOfVariation(values: number[]): number {
  const avg = mean(values);
  if (avg === 0) return 0;
  return standardDeviation(values) / Math.abs(avg);
}

/**
 * Calculate exponential moving average
 */
export function exponentialMovingAverage(values: number[], alpha: number = 0.3): number {
  if (values.length === 0) return 0;
  let ema = values[0];
  for (let i = 1; i < values.length; i++) {
    ema = alpha * values[i] + (1 - alpha) * ema;
  }
  return ema;
}

/**
 * Score how close a value is to an optimal target within a range
 * Returns 0-100 where 100 = at optimal value
 */
export function proximityScore(
  value: number,
  range: { min: number; max: number; optimal: number }
): number {
  if (value < range.min || value > range.max) {
    // Outside range - calculate distance penalty
    const distance = value < range.min
      ? range.min - value
      : value - range.max;
    const rangeSize = range.max - range.min;
    const penalty = Math.min(distance / rangeSize, 1);
    return Math.max(0, 50 * (1 - penalty));
  }

  // Inside range - score based on proximity to optimal
  const distanceFromOptimal = Math.abs(value - range.optimal);
  const maxDistance = Math.max(
    Math.abs(range.optimal - range.min),
    Math.abs(range.optimal - range.max)
  );

  if (maxDistance === 0) return 100;
  return 100 * (1 - distanceFromOptimal / maxDistance);
}

/**
 * Calculate trend from a series of values
 * Returns: positive = increasing, negative = decreasing, ~0 = stable
 */
export function calculateTrend(values: number[]): number {
  if (values.length < 2) return 0;

  const n = values.length;
  const indices = Array.from({ length: n }, (_, i) => i);

  const avgX = mean(indices);
  const avgY = mean(values);

  let numerator = 0;
  let denominator = 0;
  for (let i = 0; i < n; i++) {
    numerator += (indices[i] - avgX) * (values[i] - avgY);
    denominator += Math.pow(indices[i] - avgX, 2);
  }

  if (denominator === 0) return 0;
  return numerator / denominator;
}

/**
 * Sigmoid function for smooth scoring curves
 */
export function sigmoid(x: number, midpoint: number = 0, steepness: number = 1): number {
  return 1 / (1 + Math.exp(-steepness * (x - midpoint)));
}

/**
 * Calculate percentile rank of a value in a dataset
 */
export function percentileRank(value: number, dataset: number[]): number {
  if (dataset.length === 0) return 50;
  const sorted = [...dataset].sort((a, b) => a - b);
  const below = sorted.filter(v => v < value).length;
  const equal = sorted.filter(v => v === value).length;
  return ((below + 0.5 * equal) / sorted.length) * 100;
}

/**
 * Apply exponential decay to a value based on elapsed time
 */
export function applyDecay(
  baseValue: number,
  elapsedDays: number,
  decayRate: number,
  maxDecay: number = 0.5
): number {
  const decay = Math.min(1 - Math.exp(-decayRate * elapsedDays), maxDecay);
  return baseValue * (1 - decay);
}

/**
 * Calculate a composite score from multiple sub-scores with diminishing returns
 */
export function compositeWithDiminishing(
  scores: number[],
  weights: number[],
  diminishingFactor: number = 0.85
): number {
  if (scores.length !== weights.length) {
    throw new Error('Scores and weights must have equal length');
  }

  // Sort by weighted contribution descending
  const paired = scores.map((s, i) => ({ score: s * weights[i], weight: weights[i] }));
  paired.sort((a, b) => b.score - a.score);

  let total = 0;
  let weightSum = 0;
  let factor = 1;

  for (const { score, weight } of paired) {
    total += score * factor;
    weightSum += weight * factor;
    factor *= diminishingFactor;
  }

  return weightSum > 0 ? total / weightSum : 0;
}

/**
 * Simple Pearson correlation coefficient between two datasets
 */
export function pearsonCorrelation(x: number[], y: number[]): number {
  if (x.length !== y.length || x.length < 2) return 0;

  const n = x.length;
  const avgX = mean(x);
  const avgY = mean(y);

  let numerator = 0;
  let denomX = 0;
  let denomY = 0;

  for (let i = 0; i < n; i++) {
    const dx = x[i] - avgX;
    const dy = y[i] - avgY;
    numerator += dx * dy;
    denomX += dx * dx;
    denomY += dy * dy;
  }

  const denominator = Math.sqrt(denomX * denomY);
  return denominator === 0 ? 0 : numerator / denominator;
}
