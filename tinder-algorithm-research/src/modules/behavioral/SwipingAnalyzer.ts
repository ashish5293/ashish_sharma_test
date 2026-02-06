/**
 * Swiping Strategy Optimization Analyzer
 *
 * Analyzes swiping behavior patterns to identify strategies
 * associated with improved algorithmic ranking.
 *
 * Research Goals:
 * - Identify swipe behavior patterns associated with ranking improvement
 * - Determine optimal right swipe ratio and selectiveness
 * - Analyze swipe speed and dwell time impact
 * - Track selectivity calibration over time
 */

import {
  SwipingBehavior,
  DailySwipeRecord,
  OptimizationRecommendation,
  MetricTrend,
} from '../../models/types';
import { OPTIMAL_RANGES } from '../../config/defaults';
import {
  clamp,
  proximityScore,
  mean,
  standardDeviation,
  coefficientOfVariation,
  calculateTrend,
  exponentialMovingAverage,
} from '../../utils/math';

export interface SwipingAnalysis {
  overallScore: number;
  selectivenessScore: number;
  consistencyScore: number;
  dwellTimeScore: number;
  speedScore: number;
  matchEfficiencyScore: number;
  penaltyRisk: number;               // 0-100 risk of algorithmic penalty
  recommendations: OptimizationRecommendation[];
  breakdown: SwipingBreakdown;
}

export interface SwipingBreakdown {
  rightSwipeRatio: { score: number; analysis: string };
  dailySwipeVolume: { score: number; analysis: string };
  swipeConsistency: { score: number; analysis: string };
  dwellTime: { score: number; analysis: string };
  selectivenessCalibration: { score: number; analysis: string };
  matchConversion: { score: number; analysis: string };
  massSwipingRisk: { score: number; analysis: string };
}

export class SwipingAnalyzer {
  /**
   * Perform comprehensive swiping behavior analysis
   */
  analyze(swiping: SwipingBehavior): SwipingAnalysis {
    const breakdown = this.buildBreakdown(swiping);

    const selectivenessScore = this.scoreSelectiveness(swiping);
    const consistencyScore = this.scoreConsistency(swiping);
    const dwellTimeScore = this.scoreDwellTime(swiping);
    const speedScore = this.scoreSpeed(swiping);
    const matchEfficiencyScore = this.scoreMatchEfficiency(swiping);
    const penaltyRisk = this.assessPenaltyRisk(swiping);

    const overallScore = Math.round(
      selectivenessScore * 0.30 +
      consistencyScore * 0.20 +
      dwellTimeScore * 0.15 +
      speedScore * 0.10 +
      matchEfficiencyScore * 0.15 +
      (100 - penaltyRisk) * 0.10
    );

    const recommendations = this.generateRecommendations(swiping, breakdown);

    return {
      overallScore: clamp(overallScore, 0, 100),
      selectivenessScore,
      consistencyScore,
      dwellTimeScore,
      speedScore,
      matchEfficiencyScore,
      penaltyRisk,
      recommendations,
      breakdown,
    };
  }

  /**
   * Score selectiveness (right swipe ratio)
   *
   * Research indicates that overly generous swiping (>50%) triggers
   * algorithmic penalties, while being too selective (<10%) limits exposure.
   */
  private scoreSelectiveness(swiping: SwipingBehavior): number {
    return Math.round(
      proximityScore(swiping.rightSwipeRatio, OPTIMAL_RANGES.swiping.rightSwipeRatio)
    );
  }

  /**
   * Score consistency of swiping behavior over time
   */
  private scoreConsistency(swiping: SwipingBehavior): number {
    if (swiping.dailySwipeHistory.length < 3) return 50;

    const dailyRatios = swiping.dailySwipeHistory.map(d => {
      const total = d.rightSwipes + d.leftSwipes + d.superLikes;
      return total > 0 ? d.rightSwipes / total : 0;
    });

    const cv = coefficientOfVariation(dailyRatios);

    // Lower CV = more consistent = better
    if (cv < 0.15) return 95;
    if (cv < 0.25) return 80;
    if (cv < 0.40) return 60;
    if (cv < 0.60) return 40;
    return 20;
  }

  /**
   * Score dwell time (time spent viewing profiles before swiping)
   *
   * Research suggests spending adequate time viewing profiles signals
   * genuine evaluation rather than automated or mass swiping.
   */
  private scoreDwellTime(swiping: SwipingBehavior): number {
    return Math.round(
      proximityScore(swiping.averageDwellTime, OPTIMAL_RANGES.swiping.dwellTimeSeconds)
    );
  }

  /**
   * Score swiping speed
   */
  private scoreSpeed(swiping: SwipingBehavior): number {
    return Math.round(
      proximityScore(swiping.averageSwipeSpeed, OPTIMAL_RANGES.swiping.swipeSpeedSeconds)
    );
  }

  /**
   * Score match efficiency (matches per right swipe)
   */
  private scoreMatchEfficiency(swiping: SwipingBehavior): number {
    if (swiping.rightSwipes === 0) return 0;

    const history = swiping.dailySwipeHistory;
    const totalMatches = history.reduce((sum, d) => sum + d.matchesFromSwipes, 0);
    const totalRightSwipes = history.reduce((sum, d) => sum + d.rightSwipes, 0);

    if (totalRightSwipes === 0) return 0;

    const matchRate = totalMatches / totalRightSwipes;

    // Match rates vary widely, but higher is better
    if (matchRate >= 0.15) return 95;
    if (matchRate >= 0.10) return 80;
    if (matchRate >= 0.05) return 65;
    if (matchRate >= 0.02) return 45;
    if (matchRate >= 0.01) return 30;
    return 15;
  }

  /**
   * Assess risk of mass swiping penalty
   */
  private assessPenaltyRisk(swiping: SwipingBehavior): number {
    let risk = 0;

    // High right swipe ratio is the biggest risk factor
    if (swiping.rightSwipeRatio > 0.80) risk += 40;
    else if (swiping.rightSwipeRatio > 0.60) risk += 20;
    else if (swiping.rightSwipeRatio > 0.50) risk += 10;

    // Very fast swiping indicates automated or careless behavior
    if (swiping.averageSwipeSpeed < 1.0) risk += 30;
    else if (swiping.averageSwipeSpeed < 1.5) risk += 15;

    // Very low dwell time
    if (swiping.averageDwellTime < 1.0) risk += 20;
    else if (swiping.averageDwellTime < 2.0) risk += 10;

    // Check for binge swiping days
    const dailyTotals = swiping.dailySwipeHistory.map(d => d.totalViewed);
    const maxDaily = dailyTotals.length > 0 ? Math.max(...dailyTotals) : 0;
    if (maxDaily > 200) risk += 15;
    else if (maxDaily > 150) risk += 8;

    return clamp(risk, 0, 100);
  }

  /**
   * Build complete breakdown
   */
  private buildBreakdown(swiping: SwipingBehavior): SwipingBreakdown {
    const optRatio = OPTIMAL_RANGES.swiping.rightSwipeRatio;
    const optDwell = OPTIMAL_RANGES.swiping.dwellTimeSeconds;

    return {
      rightSwipeRatio: {
        score: this.scoreSelectiveness(swiping),
        analysis: `Right swipe ratio: ${(swiping.rightSwipeRatio * 100).toFixed(1)}%. ` +
          `Optimal range: ${optRatio.min * 100}-${optRatio.max * 100}%. ` +
          (swiping.rightSwipeRatio > optRatio.max
            ? 'Too generous - reduce selectiveness to avoid penalty.'
            : swiping.rightSwipeRatio < optRatio.min
            ? 'Very selective - may limit exposure opportunities.'
            : 'Within optimal range.'),
      },
      dailySwipeVolume: {
        score: Math.round(proximityScore(
          mean(swiping.dailySwipeHistory.map(d => d.totalViewed)),
          OPTIMAL_RANGES.swiping.dailySwipes
        )),
        analysis: `Average daily swipes: ${Math.round(mean(swiping.dailySwipeHistory.map(d => d.totalViewed)))}. ` +
          `Optimal: ${OPTIMAL_RANGES.swiping.dailySwipes.optimal}.`,
      },
      swipeConsistency: {
        score: this.scoreConsistency(swiping),
        analysis: `Selectiveness consistency: ${swiping.selectivenessConsistency}/100. ` +
          (swiping.selectivenessConsistency > 70
            ? 'Good consistency signals authentic evaluation.'
            : 'Inconsistent patterns may signal unreliable behavior to algorithm.'),
      },
      dwellTime: {
        score: this.scoreDwellTime(swiping),
        analysis: `Average dwell time: ${swiping.averageDwellTime.toFixed(1)}s. ` +
          `Optimal: ${optDwell.min}-${optDwell.max}s. ` +
          (swiping.averageDwellTime < optDwell.min
            ? 'Too fast - appears like mass swiping.'
            : swiping.averageDwellTime > optDwell.max
            ? 'Slow but thorough - not penalized but could be more efficient.'
            : 'Good evaluation pace.'),
      },
      selectivenessCalibration: {
        score: this.scoreSelectivenessCalibration(swiping),
        analysis: this.analyzeSelectivenessCalibration(swiping),
      },
      matchConversion: {
        score: this.scoreMatchEfficiency(swiping),
        analysis: this.analyzeMatchConversion(swiping),
      },
      massSwipingRisk: {
        score: 100 - this.assessPenaltyRisk(swiping),
        analysis: this.assessPenaltyRisk(swiping) > 50
          ? 'HIGH RISK: Current swiping pattern is likely triggering algorithmic penalties.'
          : this.assessPenaltyRisk(swiping) > 25
          ? 'Moderate risk: Some swiping patterns may be suboptimal.'
          : 'Low risk: Swiping behavior appears healthy to the algorithm.',
      },
    };
  }

  /**
   * Score how well selectiveness has calibrated over time
   */
  private scoreSelectivenessCalibration(swiping: SwipingBehavior): number {
    if (swiping.dailySwipeHistory.length < 7) return 50;

    const recentDays = swiping.dailySwipeHistory.slice(-7);
    const recentRatios = recentDays.map(d => {
      const total = d.rightSwipes + d.leftSwipes + d.superLikes;
      return total > 0 ? d.rightSwipes / total : 0;
    });

    const recentAvg = mean(recentRatios);
    const optRange = OPTIMAL_RANGES.swiping.rightSwipeRatio;

    return Math.round(proximityScore(recentAvg, optRange));
  }

  /**
   * Analyze selectiveness calibration trend
   */
  private analyzeSelectivenessCalibration(swiping: SwipingBehavior): string {
    if (swiping.dailySwipeHistory.length < 7) {
      return 'Insufficient history for calibration analysis.';
    }

    const ratios = swiping.dailySwipeHistory.map(d => {
      const total = d.rightSwipes + d.leftSwipes + d.superLikes;
      return total > 0 ? d.rightSwipes / total : 0;
    });

    const trend = calculateTrend(ratios);
    const recentAvg = mean(ratios.slice(-7));
    const optimal = OPTIMAL_RANGES.swiping.rightSwipeRatio.optimal;

    if (Math.abs(recentAvg - optimal) < 0.1) {
      return `Selectiveness is well-calibrated near optimal (${(recentAvg * 100).toFixed(0)}%).`;
    }
    if (trend > 0 && recentAvg < optimal) {
      return `Selectiveness trending toward optimal. Currently ${(recentAvg * 100).toFixed(0)}%, target ${(optimal * 100).toFixed(0)}%.`;
    }
    if (trend < 0 && recentAvg > optimal) {
      return `Becoming more selective (good). Currently ${(recentAvg * 100).toFixed(0)}%, approaching target.`;
    }
    return `Selectiveness at ${(recentAvg * 100).toFixed(0)}%, optimal is ${(optimal * 100).toFixed(0)}%. Adjust swiping habits.`;
  }

  /**
   * Analyze match conversion details
   */
  private analyzeMatchConversion(swiping: SwipingBehavior): string {
    const history = swiping.dailySwipeHistory;
    if (history.length === 0) return 'No match history available.';

    const totalMatches = history.reduce((s, d) => s + d.matchesFromSwipes, 0);
    const totalRightSwipes = history.reduce((s, d) => s + d.rightSwipes, 0);

    if (totalRightSwipes === 0) return 'No right swipes recorded.';

    const rate = totalMatches / totalRightSwipes;
    return `Match rate: ${(rate * 100).toFixed(1)}% (${totalMatches} matches from ${totalRightSwipes} right swipes). ` +
      (rate >= 0.10 ? 'Above average.' : rate >= 0.05 ? 'Average range.' : 'Below average - selectiveness adjustment may help.');
  }

  /**
   * Generate swiping optimization recommendations
   */
  private generateRecommendations(
    swiping: SwipingBehavior,
    breakdown: SwipingBreakdown
  ): OptimizationRecommendation[] {
    const recs: OptimizationRecommendation[] = [];

    if (swiping.rightSwipeRatio > 0.60) {
      recs.push({
        id: 'swipe-selective',
        category: 'behavior',
        priority: 'critical',
        title: 'Reduce Right Swipe Ratio',
        description: `Current ratio ${(swiping.rightSwipeRatio * 100).toFixed(0)}% is too high. Algorithm likely penalizing for non-selective swiping.`,
        expectedImpact: 85,
        effort: 15,
        rationale: 'Mass right-swiping is one of the strongest negative signals. The algorithm interprets it as low-quality or bot behavior.',
        actionItems: [
          `Reduce right swipe ratio to ${OPTIMAL_RANGES.swiping.rightSwipeRatio.optimal * 100}%`,
          'Take time to evaluate each profile before swiping',
          'Left-swipe on profiles that don\'t genuinely interest you',
          'Quality of matches will improve with selectiveness',
        ],
        relatedMetrics: ['behaviorScore', 'matchRate', 'matchQuality'],
        riskLevel: 'none',
      });
    }

    if (swiping.averageDwellTime < 2.0) {
      recs.push({
        id: 'swipe-dwell',
        category: 'behavior',
        priority: 'high',
        title: 'Increase Profile Evaluation Time',
        description: 'Average dwell time is very short, resembling automated swiping.',
        expectedImpact: 60,
        effort: 10,
        rationale: 'Low dwell time signals to the algorithm that profiles aren\'t being genuinely evaluated.',
        actionItems: [
          'Spend at least 3-5 seconds viewing each profile',
          'Look through multiple photos before swiping',
          'Read bios before making decisions',
        ],
        relatedMetrics: ['behaviorScore', 'matchQuality'],
        riskLevel: 'none',
      });
    }

    if (this.scoreConsistency(swiping) < 50) {
      recs.push({
        id: 'swipe-consistency',
        category: 'behavior',
        priority: 'medium',
        title: 'Maintain Consistent Swiping Pattern',
        description: 'Swiping selectiveness varies significantly day to day.',
        expectedImpact: 40,
        effort: 10,
        rationale: 'Consistent behavior signals authentic usage. Erratic patterns may confuse the matching algorithm.',
        actionItems: [
          'Aim for similar selectiveness each session',
          'Avoid binge-swiping sessions with different standards',
          'Set a mental target ratio and stick to it',
        ],
        relatedMetrics: ['behaviorScore', 'matchConsistency'],
        riskLevel: 'none',
      });
    }

    const dailyTotals = swiping.dailySwipeHistory.map(d => d.totalViewed);
    const avgDaily = mean(dailyTotals);
    if (avgDaily > OPTIMAL_RANGES.swiping.dailySwipes.max) {
      recs.push({
        id: 'swipe-volume',
        category: 'behavior',
        priority: 'medium',
        title: 'Reduce Daily Swipe Volume',
        description: `Average ${Math.round(avgDaily)} swipes/day exceeds optimal. Moderate usage is healthier algorithmically.`,
        expectedImpact: 45,
        effort: 10,
        rationale: 'Excessive daily swipes combined with other factors can trigger volume-based penalties.',
        actionItems: [
          `Target ${OPTIMAL_RANGES.swiping.dailySwipes.optimal} swipes per day`,
          'Spread swiping across 2-3 short sessions',
          'Focus on quality evaluation over quantity',
        ],
        relatedMetrics: ['behaviorScore', 'penaltyRisk'],
        riskLevel: 'none',
      });
    }

    return recs.sort((a, b) => b.expectedImpact - a.expectedImpact);
  }
}
