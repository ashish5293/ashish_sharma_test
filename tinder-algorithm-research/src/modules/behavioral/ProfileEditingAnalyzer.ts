/**
 * Profile Editing Behavior Analyzer
 *
 * Analyzes profile modification patterns to determine whether
 * edits trigger ranking resets, boosts, or penalties.
 *
 * Research Goals:
 * - Determine whether edits trigger ranking resets or boosts
 * - Identify optimal edit frequency and magnitude
 * - Analyze impact of different edit types
 * - Develop strategic profile refresh cycles
 */

import {
  ProfileEditingBehavior,
  ProfileEditRecord,
  OptimizationRecommendation,
} from '../../models/types';
import { OPTIMAL_RANGES } from '../../config/defaults';
import { clamp, mean, proximityScore } from '../../utils/math';

export interface ProfileEditingAnalysis {
  overallScore: number;
  frequencyScore: number;
  strategyScore: number;
  timingScore: number;
  impactScore: number;
  recommendations: OptimizationRecommendation[];
  breakdown: EditingBreakdown;
}

export interface EditingBreakdown {
  editFrequency: { score: number; analysis: string };
  editMagnitude: { score: number; analysis: string };
  photoRefreshRate: { score: number; analysis: string };
  bioUpdateRate: { score: number; analysis: string };
  editTiming: { score: number; analysis: string };
  overEditingRisk: { score: number; analysis: string };
}

export class ProfileEditingAnalyzer {
  /**
   * Perform comprehensive profile editing analysis
   */
  analyze(editing: ProfileEditingBehavior): ProfileEditingAnalysis {
    const breakdown = this.buildBreakdown(editing);

    const frequencyScore = this.scoreFrequency(editing);
    const strategyScore = this.scoreStrategy(editing);
    const timingScore = this.scoreTiming(editing);
    const impactScore = this.scoreImpact(editing);

    const overallScore = Math.round(
      frequencyScore * 0.30 +
      strategyScore * 0.30 +
      timingScore * 0.20 +
      impactScore * 0.20
    );

    const recommendations = this.generateRecommendations(editing, breakdown);

    return {
      overallScore: clamp(overallScore, 0, 100),
      frequencyScore,
      strategyScore,
      timingScore,
      impactScore,
      recommendations,
      breakdown,
    };
  }

  /**
   * Score edit frequency against optimal ranges
   */
  private scoreFrequency(editing: ProfileEditingBehavior): number {
    const optMajor = OPTIMAL_RANGES.profileEditing.majorEditIntervalDays;
    const optMinor = OPTIMAL_RANGES.profileEditing.minorEditIntervalDays;

    // Calculate actual intervals
    const majorEdits = editing.editHistory.filter(e => e.magnitude === 'major');
    const minorEdits = editing.editHistory.filter(e => e.magnitude === 'minor');

    let majorScore = 50;
    let minorScore = 50;

    if (majorEdits.length >= 2) {
      const intervals = this.calculateIntervals(majorEdits);
      const avgInterval = mean(intervals);
      majorScore = proximityScore(avgInterval, optMajor);
    }

    if (minorEdits.length >= 2) {
      const intervals = this.calculateIntervals(minorEdits);
      const avgInterval = mean(intervals);
      minorScore = proximityScore(avgInterval, optMinor);
    }

    return Math.round((majorScore + minorScore) / 2);
  }

  /**
   * Score editing strategy (types and proportions)
   */
  private scoreStrategy(editing: ProfileEditingBehavior): number {
    if (editing.editHistory.length === 0) return 30;

    let score = 50;

    // Good ratio of major to minor edits
    const majorRatio = editing.majorEditCount / Math.max(editing.totalEdits, 1);
    if (majorRatio >= 0.2 && majorRatio <= 0.4) score += 20;
    else if (majorRatio > 0.6) score -= 10;

    // Photo edits are high-impact
    const photoEdits = editing.editHistory.filter(
      e => e.editType === 'photo_add' || e.editType === 'photo_remove' || e.editType === 'photo_reorder'
    ).length;
    const photoEditRatio = photoEdits / Math.max(editing.editHistory.length, 1);
    if (photoEditRatio >= 0.3 && photoEditRatio <= 0.6) score += 15;

    // Bio updates show effort
    const bioEdits = editing.editHistory.filter(e => e.editType === 'bio_update').length;
    if (bioEdits > 0 && bioEdits <= 5) score += 10;

    // Not too many demographic changes (looks unstable)
    const demoEdits = editing.editHistory.filter(e => e.editType === 'demographic_change').length;
    if (demoEdits > 3) score -= 10;

    return clamp(score, 0, 100);
  }

  /**
   * Score edit timing strategy
   */
  private scoreTiming(editing: ProfileEditingBehavior): number {
    if (editing.editHistory.length === 0) return 40;

    const daysSinceLastEdit = editing.lastEditDate
      ? (Date.now() - editing.lastEditDate.getTime()) / (1000 * 60 * 60 * 24)
      : 999;

    // Check weekly edit rate
    const recentEdits = editing.editHistory.filter(e => {
      const daysAgo = (Date.now() - e.date.getTime()) / (1000 * 60 * 60 * 24);
      return daysAgo <= 7;
    });

    let score = 50;

    // Optimal: some edits recently but not too many
    if (daysSinceLastEdit <= 30 && daysSinceLastEdit >= 7) score += 20;
    else if (daysSinceLastEdit > 60) score -= 15;

    // Not too many edits per week
    if (recentEdits.length <= OPTIMAL_RANGES.profileEditing.maxEditsPerWeek) {
      score += 15;
    } else {
      score -= 10;
    }

    return clamp(score, 0, 100);
  }

  /**
   * Score observed impact of edits
   */
  private scoreImpact(editing: ProfileEditingBehavior): number {
    if (editing.editHistory.length === 0) return 50;

    // Check if edits have observed positive impacts
    const editsWithImpact = editing.editHistory.filter(e => e.impactObserved);
    const positiveImpacts = editsWithImpact.filter(e =>
      e.impactObserved?.toLowerCase().includes('positive') ||
      e.impactObserved?.toLowerCase().includes('increase') ||
      e.impactObserved?.toLowerCase().includes('improve')
    ).length;

    if (editsWithImpact.length === 0) return 50; // No data

    const positiveRatio = positiveImpacts / editsWithImpact.length;
    return clamp(Math.round(positiveRatio * 100), 0, 100);
  }

  /**
   * Calculate intervals between edits in days
   */
  private calculateIntervals(edits: ProfileEditRecord[]): number[] {
    if (edits.length < 2) return [];

    const sorted = [...edits].sort((a, b) => a.date.getTime() - b.date.getTime());
    const intervals: number[] = [];

    for (let i = 1; i < sorted.length; i++) {
      const diffMs = sorted[i].date.getTime() - sorted[i - 1].date.getTime();
      intervals.push(diffMs / (1000 * 60 * 60 * 24));
    }

    return intervals;
  }

  /**
   * Build complete breakdown
   */
  private buildBreakdown(editing: ProfileEditingBehavior): EditingBreakdown {
    const daysSinceLastEdit = editing.lastEditDate
      ? Math.round((Date.now() - editing.lastEditDate.getTime()) / (1000 * 60 * 60 * 24))
      : -1;

    const recentWeekEdits = editing.editHistory.filter(e => {
      const daysAgo = (Date.now() - e.date.getTime()) / (1000 * 60 * 60 * 24);
      return daysAgo <= 7;
    }).length;

    return {
      editFrequency: {
        score: this.scoreFrequency(editing),
        analysis: `Total edits: ${editing.totalEdits}. ` +
          `Average interval: ${editing.editFrequencyDays.toFixed(0)} days. ` +
          `Last edit: ${daysSinceLastEdit >= 0 ? daysSinceLastEdit + ' days ago' : 'unknown'}.`,
      },
      editMagnitude: {
        score: this.scoreStrategy(editing),
        analysis: `${editing.majorEditCount} major edits, ${editing.minorEditCount} minor edits. ` +
          (editing.majorEditCount > editing.minorEditCount * 2
            ? 'Too many major edits - may trigger instability signals.'
            : 'Good balance of major and minor edits.'),
      },
      photoRefreshRate: {
        score: clamp(Math.round(proximityScore(
          editing.photoReplacements,
          { min: 1, max: 10, optimal: 4 }
        )), 0, 100),
        analysis: `${editing.photoReplacements} photo replacements. ` +
          (editing.photoReplacements === 0
            ? 'Consider refreshing photos periodically.'
            : 'Photo replacements are hypothesized to trigger re-scoring.'),
      },
      bioUpdateRate: {
        score: clamp(Math.round(proximityScore(
          editing.bioUpdates,
          { min: 1, max: 8, optimal: 3 }
        )), 0, 100),
        analysis: `${editing.bioUpdates} bio updates. ` +
          (editing.bioUpdates === 0
            ? 'Consider refining bio periodically.'
            : 'Bio updates show active profile maintenance.'),
      },
      editTiming: {
        score: this.scoreTiming(editing),
        analysis: `${recentWeekEdits} edits in past week. ` +
          `Max recommended: ${OPTIMAL_RANGES.profileEditing.maxEditsPerWeek}/week. ` +
          (recentWeekEdits > OPTIMAL_RANGES.profileEditing.maxEditsPerWeek
            ? 'Excessive recent edits may trigger penalties.'
            : 'Edit frequency is within healthy range.'),
      },
      overEditingRisk: {
        score: recentWeekEdits <= OPTIMAL_RANGES.profileEditing.maxEditsPerWeek ? 90 : 30,
        analysis: recentWeekEdits > OPTIMAL_RANGES.profileEditing.maxEditsPerWeek
          ? 'Over-editing risk: too many edits may signal instability to the algorithm.'
          : 'No over-editing risk detected.',
      },
    };
  }

  /**
   * Generate editing optimization recommendations
   */
  private generateRecommendations(
    editing: ProfileEditingBehavior,
    breakdown: EditingBreakdown
  ): OptimizationRecommendation[] {
    const recs: OptimizationRecommendation[] = [];

    const daysSinceLastEdit = editing.lastEditDate
      ? (Date.now() - editing.lastEditDate.getTime()) / (1000 * 60 * 60 * 24)
      : 999;

    if (daysSinceLastEdit > 60) {
      recs.push({
        id: 'edit-refresh',
        category: 'strategy',
        priority: 'high',
        title: 'Perform Strategic Profile Refresh',
        description: 'Profile hasn\'t been updated in over 60 days. A refresh may trigger algorithmic re-evaluation.',
        expectedImpact: 60,
        effort: 25,
        rationale: 'Profile updates are hypothesized to trigger re-scoring, potentially resetting ranking position.',
        actionItems: [
          'Replace 1-2 photos with new high-quality images',
          'Rewrite or refine bio content',
          'Update interests or tags if applicable',
          'Space changes 2-3 days apart for maximum impact',
        ],
        relatedMetrics: ['profileQuality', 'exposureRate'],
        riskLevel: 'low',
      });
    }

    const recentWeekEdits = editing.editHistory.filter(e => {
      const daysAgo = (Date.now() - e.date.getTime()) / (1000 * 60 * 60 * 24);
      return daysAgo <= 7;
    }).length;

    if (recentWeekEdits > OPTIMAL_RANGES.profileEditing.maxEditsPerWeek) {
      recs.push({
        id: 'edit-excessive',
        category: 'strategy',
        priority: 'high',
        title: 'Reduce Edit Frequency',
        description: 'Too many recent edits may be triggering instability signals.',
        expectedImpact: 50,
        effort: 5,
        rationale: 'Frequent edits may cause the algorithm to repeatedly re-evaluate, potentially causing ranking instability.',
        actionItems: [
          `Limit edits to ${OPTIMAL_RANGES.profileEditing.maxEditsPerWeek} per week`,
          'Plan changes before making them',
          'Batch small changes together rather than making them individually',
        ],
        relatedMetrics: ['trustScore', 'exposureRate'],
        riskLevel: 'none',
      });
    }

    if (editing.photoReplacements === 0 && editing.totalEdits > 0) {
      recs.push({
        id: 'edit-photos',
        category: 'strategy',
        priority: 'medium',
        title: 'Include Photo Updates in Edit Strategy',
        description: 'Profile edits have not included photo changes. Photo updates have highest impact.',
        expectedImpact: 55,
        effort: 20,
        rationale: 'Photo updates are the highest-impact edit type, most likely to trigger positive re-scoring.',
        actionItems: [
          'Replace your weakest photo with a new high-quality image',
          'Consider photo ordering changes',
          `Refresh photos every ${OPTIMAL_RANGES.photos.refreshIntervalDays.optimal} days`,
        ],
        relatedMetrics: ['photoScore', 'exposureRate'],
        riskLevel: 'low',
      });
    }

    return recs.sort((a, b) => b.expectedImpact - a.expectedImpact);
  }
}
