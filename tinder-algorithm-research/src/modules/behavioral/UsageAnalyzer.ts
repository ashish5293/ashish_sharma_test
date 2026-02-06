/**
 * App Usage Behavior Optimization Analyzer
 *
 * Analyzes daily usage patterns, session behavior, and activity
 * consistency to determine engagement habits correlated with
 * algorithmic boosting.
 *
 * Research Goals:
 * - Determine engagement habits correlated with algorithmic boosting
 * - Identify optimal daily usage frequency and timing
 * - Analyze consistency vs binge usage impact
 * - Evaluate return-from-inactivity patterns
 */

import {
  UsageBehavior,
  DailyUsageRecord,
  TimeSlot,
  UsagePattern,
  OptimizationRecommendation,
} from '../../models/types';
import { OPTIMAL_RANGES, DECAY_CONSTANTS } from '../../config/defaults';
import {
  clamp,
  mean,
  standardDeviation,
  coefficientOfVariation,
  proximityScore,
  calculateTrend,
} from '../../utils/math';

export interface UsageAnalysis {
  overallScore: number;
  frequencyScore: number;
  consistencyScore: number;
  timingScore: number;
  sessionQualityScore: number;
  inactivityRisk: number;
  patternType: UsagePattern;
  recommendations: OptimizationRecommendation[];
  breakdown: UsageBreakdown;
}

export interface UsageBreakdown {
  dailyFrequency: { score: number; analysis: string };
  sessionDuration: { score: number; analysis: string };
  activityConsistency: { score: number; analysis: string };
  peakTimingAlignment: { score: number; analysis: string };
  bingeDetection: { score: number; analysis: string };
  inactivityGaps: { score: number; analysis: string };
  usagePatternType: { score: number; analysis: string };
}

export class UsageAnalyzer {
  /**
   * Perform comprehensive usage behavior analysis
   */
  analyze(usage: UsageBehavior): UsageAnalysis {
    const breakdown = this.buildBreakdown(usage);

    const frequencyScore = this.scoreFrequency(usage);
    const consistencyScore = this.scoreConsistency(usage);
    const timingScore = this.scoreTiming(usage);
    const sessionQualityScore = this.scoreSessionQuality(usage);
    const inactivityRisk = this.assessInactivityRisk(usage);
    const patternType = this.classifyUsagePattern(usage);

    const overallScore = Math.round(
      frequencyScore * 0.25 +
      consistencyScore * 0.30 +
      timingScore * 0.15 +
      sessionQualityScore * 0.15 +
      (100 - inactivityRisk) * 0.15
    );

    const recommendations = this.generateRecommendations(usage, breakdown);

    return {
      overallScore: clamp(overallScore, 0, 100),
      frequencyScore,
      consistencyScore,
      timingScore,
      sessionQualityScore,
      inactivityRisk,
      patternType,
      recommendations,
      breakdown,
    };
  }

  /**
   * Score daily usage frequency
   */
  private scoreFrequency(usage: UsageBehavior): number {
    return Math.round(
      proximityScore(usage.dailyOpenCount, OPTIMAL_RANGES.usage.dailySessions)
    );
  }

  /**
   * Score consistency of usage across days
   *
   * The algorithm likely rewards consistent daily activity over
   * sporadic binge usage patterns.
   */
  private scoreConsistency(usage: UsageBehavior): number {
    if (usage.dailyUsageHistory.length < 3) return 50;

    // Calculate how many of the last 7 days had activity
    const recent = usage.dailyUsageHistory.slice(-7);
    const activeDays = recent.filter(d => d.sessionCount > 0).length;
    const threshold = OPTIMAL_RANGES.usage.consistencyThresholdDays;

    let score = (activeDays / 7) * 80;

    // Bonus for meeting consistency threshold
    if (activeDays >= threshold) score += 20;

    // CV of daily minutes (lower = more consistent)
    const dailyMinutes = recent.map(d => d.totalMinutes);
    const cv = coefficientOfVariation(dailyMinutes);
    if (cv < 0.3) score += 10;
    else if (cv > 1.0) score -= 15;

    return clamp(Math.round(score), 0, 100);
  }

  /**
   * Score timing alignment with peak hours
   *
   * Being active during peak hours (evening) increases
   * visibility and match opportunity.
   */
  private scoreTiming(usage: UsageBehavior): number {
    if (usage.preferredTimeOfDay.length === 0) return 50;

    const peakHours = OPTIMAL_RANGES.usage.peakHours;
    let peakAlignment = 0;

    for (const slot of usage.preferredTimeOfDay) {
      const slotHours = Array.from(
        { length: slot.hourEnd - slot.hourStart },
        (_, i) => slot.hourStart + i
      );
      const overlap = slotHours.filter(h => peakHours.includes(h)).length;
      peakAlignment += (overlap / peakHours.length) * slot.activityLevel;
    }

    return clamp(Math.round(peakAlignment), 0, 100);
  }

  /**
   * Score session quality (duration and engagement)
   */
  private scoreSessionQuality(usage: UsageBehavior): number {
    const sessionRange = OPTIMAL_RANGES.usage.sessionMinutes;
    const durationScore = proximityScore(usage.averageSessionDuration, sessionRange);

    // Check if sessions are productive (swipes + messages per minute)
    if (usage.dailyUsageHistory.length > 0) {
      const recent = usage.dailyUsageHistory.slice(-7);
      const avgProductivity = mean(recent.map(d => {
        return d.totalMinutes > 0
          ? (d.swipeCount + d.messagesSent) / d.totalMinutes
          : 0;
      }));

      // Optimal: 3-8 actions per minute
      const productivityScore = proximityScore(avgProductivity, { min: 2, max: 10, optimal: 5 });
      return Math.round((durationScore + productivityScore) / 2);
    }

    return Math.round(durationScore);
  }

  /**
   * Assess inactivity risk
   */
  private assessInactivityRisk(usage: UsageBehavior): number {
    let risk = 0;

    // Long gaps are penalized
    if (usage.longestInactivityGap > 14) risk += 40;
    else if (usage.longestInactivityGap > 7) risk += 25;
    else if (usage.longestInactivityGap > 3) risk += 10;

    // Check recent activity
    if (usage.dailyUsageHistory.length > 0) {
      const recent = usage.dailyUsageHistory.slice(-3);
      const recentActive = recent.filter(d => d.sessionCount > 0).length;
      if (recentActive === 0) risk += 30;
      else if (recentActive === 1) risk += 15;
    }

    // Low daily opens
    if (usage.dailyOpenCount < 1) risk += 20;

    return clamp(risk, 0, 100);
  }

  /**
   * Classify usage pattern type
   */
  private classifyUsagePattern(usage: UsageBehavior): UsagePattern {
    if (usage.dailyUsageHistory.length < 5) {
      return { type: 'sporadic', confidence: 0.3, description: 'Insufficient data for pattern classification.' };
    }

    const dailyMinutes = usage.dailyUsageHistory.map(d => d.totalMinutes);
    const cv = coefficientOfVariation(dailyMinutes);
    const trend = calculateTrend(dailyMinutes);
    const avgMinutes = mean(dailyMinutes);

    if (usage.bingeDetected || cv > 1.5) {
      return {
        type: 'binge',
        confidence: 0.8,
        description: 'Usage is characterized by sporadic heavy sessions. Algorithm likely penalizes this pattern.',
      };
    }

    if (cv < 0.3 && avgMinutes >= 10) {
      return {
        type: 'consistent',
        confidence: 0.9,
        description: 'Usage is consistent and regular. This is the optimal pattern for algorithmic ranking.',
      };
    }

    if (trend > 1) {
      return {
        type: 'growing',
        confidence: 0.7,
        description: 'Usage is increasing. Algorithm may interpret as returning engagement.',
      };
    }

    if (trend < -1) {
      return {
        type: 'declining',
        confidence: 0.7,
        description: 'Usage is decreasing. May trigger inactivity-related score decay.',
      };
    }

    return {
      type: 'sporadic',
      confidence: 0.6,
      description: 'Usage lacks consistent pattern. Establishing routine would improve algorithmic standing.',
    };
  }

  /**
   * Build complete breakdown
   */
  private buildBreakdown(usage: UsageBehavior): UsageBreakdown {
    return {
      dailyFrequency: {
        score: this.scoreFrequency(usage),
        analysis: `Daily opens: ${usage.dailyOpenCount}. ` +
          `Optimal: ${OPTIMAL_RANGES.usage.dailySessions.min}-${OPTIMAL_RANGES.usage.dailySessions.max} sessions.`,
      },
      sessionDuration: {
        score: Math.round(proximityScore(
          usage.averageSessionDuration,
          OPTIMAL_RANGES.usage.sessionMinutes
        )),
        analysis: `Average session: ${usage.averageSessionDuration.toFixed(0)} minutes. ` +
          `Optimal: ${OPTIMAL_RANGES.usage.sessionMinutes.min}-${OPTIMAL_RANGES.usage.sessionMinutes.max} minutes.`,
      },
      activityConsistency: {
        score: this.scoreConsistency(usage),
        analysis: `Consistency score: ${usage.activityConsistencyScore}/100. ` +
          `Active ${usage.totalActiveDays} total days.`,
      },
      peakTimingAlignment: {
        score: this.scoreTiming(usage),
        analysis: `Peak hours are ${OPTIMAL_RANGES.usage.peakHours.map(h => `${h}:00`).join(', ')}. ` +
          (usage.preferredTimeOfDay.length > 0
            ? `Your peak: ${usage.preferredTimeOfDay.map(t => `${t.hourStart}:00-${t.hourEnd}:00`).join(', ')}.`
            : 'No preferred time detected.'),
      },
      bingeDetection: {
        score: usage.bingeDetected ? 20 : 90,
        analysis: usage.bingeDetected
          ? 'Binge usage pattern detected. This pattern is likely penalized by the algorithm.'
          : 'No binge pattern detected. Usage distribution appears healthy.',
      },
      inactivityGaps: {
        score: 100 - this.assessInactivityRisk(usage),
        analysis: `Longest inactivity gap: ${usage.longestInactivityGap} days. ` +
          (usage.longestInactivityGap > 7
            ? 'Extended gaps cause score decay. Maintain daily activity.'
            : 'Gap duration is manageable.'),
      },
      usagePatternType: {
        score: this.classifyUsagePattern(usage).type === 'consistent' ? 90 : 50,
        analysis: this.classifyUsagePattern(usage).description,
      },
    };
  }

  /**
   * Generate usage optimization recommendations
   */
  private generateRecommendations(
    usage: UsageBehavior,
    breakdown: UsageBreakdown
  ): OptimizationRecommendation[] {
    const recs: OptimizationRecommendation[] = [];

    if (usage.bingeDetected) {
      recs.push({
        id: 'usage-binge',
        category: 'behavior',
        priority: 'critical',
        title: 'Replace Binge Pattern with Consistent Usage',
        description: 'Binge usage (long sessions followed by inactivity) is likely penalized.',
        expectedImpact: 70,
        effort: 20,
        rationale: 'The algorithm rewards consistent daily engagement over sporadic heavy usage.',
        actionItems: [
          'Set 2-3 daily reminders to open the app briefly',
          'Limit sessions to 10-15 minutes each',
          'Spread activity across morning, afternoon, and evening',
          'Avoid marathon swiping sessions',
        ],
        relatedMetrics: ['behaviorScore', 'exposureRate', 'matchConsistency'],
        riskLevel: 'none',
      });
    }

    if (this.scoreConsistency(usage) < 50) {
      recs.push({
        id: 'usage-consistency',
        category: 'behavior',
        priority: 'high',
        title: 'Improve Activity Consistency',
        description: 'Irregular usage patterns may cause algorithmic score decay.',
        expectedImpact: 60,
        effort: 15,
        rationale: 'Consistent daily activity signals genuine engagement and maintains ranking stability.',
        actionItems: [
          `Be active at least ${OPTIMAL_RANGES.usage.consistencyThresholdDays} of 7 days`,
          'Even brief sessions (5 min) count toward consistency',
          'Set a daily routine for app usage',
        ],
        relatedMetrics: ['behaviorScore', 'exposureRate'],
        riskLevel: 'none',
      });
    }

    if (this.scoreTiming(usage) < 50) {
      recs.push({
        id: 'usage-timing',
        category: 'timing',
        priority: 'medium',
        title: 'Optimize Usage Timing',
        description: 'Usage timing is not aligned with peak hours.',
        expectedImpact: 40,
        effort: 10,
        rationale: 'Being active during peak hours (7-10pm) maximizes visibility and match opportunity.',
        actionItems: [
          'Schedule primary swiping session during evening hours',
          'Respond to messages during peak times for visibility',
          'Brief morning check-in for consistency',
        ],
        relatedMetrics: ['exposureRate', 'matchRate'],
        riskLevel: 'none',
      });
    }

    if (usage.longestInactivityGap > 7) {
      recs.push({
        id: 'usage-inactivity',
        category: 'behavior',
        priority: 'high',
        title: 'Avoid Extended Inactivity',
        description: `Longest gap was ${usage.longestInactivityGap} days. Extended absence causes score decay.`,
        expectedImpact: 55,
        effort: 5,
        rationale: 'The algorithm applies daily decay to inactive profiles, requiring effort to recover.',
        actionItems: [
          'Even during busy periods, open the app briefly daily',
          'If you must take a break, consider pausing your profile instead',
          'After returning, gradually increase activity to recover ranking',
        ],
        relatedMetrics: ['behaviorScore', 'exposureRate'],
        riskLevel: 'none',
      });
    }

    if (usage.averageSessionDuration > OPTIMAL_RANGES.usage.sessionMinutes.max * 2) {
      recs.push({
        id: 'usage-session-length',
        category: 'behavior',
        priority: 'medium',
        title: 'Shorten Session Duration',
        description: 'Sessions are much longer than optimal. Split into multiple shorter sessions.',
        expectedImpact: 35,
        effort: 10,
        rationale: 'Multiple short sessions signal healthy engagement. Very long sessions suggest desperation or boredom swiping.',
        actionItems: [
          `Target ${OPTIMAL_RANGES.usage.sessionMinutes.optimal} minute sessions`,
          'Use 2-3 sessions per day instead of 1 long session',
          'Set a timer if needed to limit session length',
        ],
        relatedMetrics: ['behaviorScore'],
        riskLevel: 'none',
      });
    }

    return recs.sort((a, b) => b.expectedImpact - a.expectedImpact);
  }
}
