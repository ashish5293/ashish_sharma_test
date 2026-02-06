/**
 * Scoring Utility Functions
 *
 * Common scoring helpers used by multiple modules to evaluate
 * and rate different aspects of profile and behavioral data.
 */

import {
  ScoreTier,
  MetricTrend,
  DesirabilityScore,
  DesirabilityComponents,
  ScoreSnapshot,
} from '../models/types';
import { DEFAULT_TIER_THRESHOLDS } from '../config/defaults';
import { clamp, calculateTrend, mean } from './math';

/**
 * Determine the score tier based on a composite score
 */
export function determineTier(score: number, thresholds?: Record<ScoreTier, number>): ScoreTier {
  const t = thresholds || DEFAULT_TIER_THRESHOLDS;
  if (score >= t[ScoreTier.ELITE]) return ScoreTier.ELITE;
  if (score >= t[ScoreTier.HIGH]) return ScoreTier.HIGH;
  if (score >= t[ScoreTier.ABOVE_AVERAGE]) return ScoreTier.ABOVE_AVERAGE;
  if (score >= t[ScoreTier.AVERAGE]) return ScoreTier.AVERAGE;
  if (score >= t[ScoreTier.BELOW_AVERAGE]) return ScoreTier.BELOW_AVERAGE;
  if (score >= t[ScoreTier.LOW]) return ScoreTier.LOW;
  return ScoreTier.PENALIZED;
}

/**
 * Determine the trend from a series of score snapshots
 */
export function determineMetricTrend(snapshots: ScoreSnapshot[]): MetricTrend {
  if (snapshots.length < 3) return MetricTrend.INSUFFICIENT_DATA;

  const scores = snapshots.map(s => s.score);
  const trend = calculateTrend(scores);
  const volatility = Math.abs(trend) / (mean(scores) || 1);

  if (volatility > 0.1) return MetricTrend.VOLATILE;
  if (trend > 0.5) return MetricTrend.INCREASING;
  if (trend < -0.5) return MetricTrend.DECREASING;
  return MetricTrend.STABLE;
}

/**
 * Build a DesirabilityScore from components
 */
export function buildDesirabilityScore(
  components: DesirabilityComponents,
  weights: Record<string, number>,
  history: ScoreSnapshot[] = []
): DesirabilityScore {
  const componentValues = [
    components.profileQuality,
    components.photoScore,
    components.behaviorScore,
    components.engagementScore,
    components.trustScore,
    components.popularityScore,
  ];

  const componentWeights = [
    weights.profileQuality || 0.15,
    weights.photoAttractiveness || 0.25,
    weights.behavioralHealth || 0.15,
    weights.engagementSuccess || 0.20,
    weights.trustCredibility || 0.10,
    weights.popularitySignals || 0.10,
  ];

  // Calculate weighted composite on 0-1000 scale
  let weightedSum = 0;
  let totalWeight = 0;
  for (let i = 0; i < componentValues.length; i++) {
    weightedSum += (componentValues[i] / 100) * componentWeights[i] * 1000;
    totalWeight += componentWeights[i];
  }

  const overall = clamp(Math.round(weightedSum / totalWeight), 0, 1000);
  const tier = determineTier(overall);
  const trend = history.length >= 3 ? determineMetricTrend(history) : MetricTrend.INSUFFICIENT_DATA;

  // Confidence increases with more history data
  const confidence = clamp(history.length / 30, 0.1, 1);

  return {
    overall,
    tier,
    components,
    confidence,
    lastUpdated: new Date(),
    trend,
    history,
  };
}

/**
 * Calculate a normalized sub-score from raw metrics
 * Returns 0-100
 */
export function normalizeScore(
  value: number,
  min: number,
  max: number,
  invert: boolean = false
): number {
  if (max === min) return 50;
  const normalized = clamp((value - min) / (max - min), 0, 1) * 100;
  return invert ? 100 - normalized : normalized;
}

/**
 * Combine multiple sub-scores with equal weighting
 */
export function averageScores(...scores: number[]): number {
  if (scores.length === 0) return 0;
  return clamp(mean(scores), 0, 100);
}

/**
 * Apply a boost or penalty multiplier to a score
 */
export function applyMultiplier(
  score: number,
  multiplier: number,
  maxScore: number = 1000
): number {
  return clamp(Math.round(score * multiplier), 0, maxScore);
}

/**
 * Score label for display purposes
 */
export function tierLabel(tier: ScoreTier): string {
  const labels: Record<ScoreTier, string> = {
    [ScoreTier.ELITE]: 'Elite (Top 5%)',
    [ScoreTier.HIGH]: 'High (Top 15%)',
    [ScoreTier.ABOVE_AVERAGE]: 'Above Average (Top 35%)',
    [ScoreTier.AVERAGE]: 'Average (Middle 30%)',
    [ScoreTier.BELOW_AVERAGE]: 'Below Average (Bottom 35%)',
    [ScoreTier.LOW]: 'Low (Bottom 15%)',
    [ScoreTier.PENALIZED]: 'Penalized (Suppressed)',
  };
  return labels[tier];
}

/**
 * Color code for tier (for reporting)
 */
export function tierColor(tier: ScoreTier): string {
  const colors: Record<ScoreTier, string> = {
    [ScoreTier.ELITE]: '#FFD700',
    [ScoreTier.HIGH]: '#00CC00',
    [ScoreTier.ABOVE_AVERAGE]: '#66CC66',
    [ScoreTier.AVERAGE]: '#FFCC00',
    [ScoreTier.BELOW_AVERAGE]: '#FF9933',
    [ScoreTier.LOW]: '#FF3333',
    [ScoreTier.PENALIZED]: '#990000',
  };
  return colors[tier];
}
