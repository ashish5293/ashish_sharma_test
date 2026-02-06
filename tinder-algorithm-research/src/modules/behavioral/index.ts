/**
 * Behavioral Optimization Module
 *
 * Aggregates swiping, usage, messaging, and profile editing analyzers
 * to provide comprehensive behavioral optimization assessment.
 */

export { SwipingAnalyzer, SwipingAnalysis } from './SwipingAnalyzer';
export { UsageAnalyzer, UsageAnalysis } from './UsageAnalyzer';
export { MessagingAnalyzer, MessagingAnalysis } from './MessagingAnalyzer';
export { ProfileEditingAnalyzer, ProfileEditingAnalysis } from './ProfileEditingAnalyzer';

import { BehavioralData, OptimizationRecommendation } from '../../models/types';
import { SwipingAnalyzer, SwipingAnalysis } from './SwipingAnalyzer';
import { UsageAnalyzer, UsageAnalysis } from './UsageAnalyzer';
import { MessagingAnalyzer, MessagingAnalysis } from './MessagingAnalyzer';
import { ProfileEditingAnalyzer, ProfileEditingAnalysis } from './ProfileEditingAnalyzer';
import { clamp } from '../../utils/math';

export interface BehavioralOptimizationReport {
  overallScore: number;
  swipingAnalysis: SwipingAnalysis;
  usageAnalysis: UsageAnalysis;
  messagingAnalysis: MessagingAnalysis;
  editingAnalysis: ProfileEditingAnalysis;
  topRecommendations: OptimizationRecommendation[];
  summary: string;
}

export class BehavioralOptimizer {
  private swipingAnalyzer = new SwipingAnalyzer();
  private usageAnalyzer = new UsageAnalyzer();
  private messagingAnalyzer = new MessagingAnalyzer();
  private editingAnalyzer = new ProfileEditingAnalyzer();

  /**
   * Generate comprehensive behavioral optimization report
   */
  analyzeBehavior(data: BehavioralData): BehavioralOptimizationReport {
    const swipingAnalysis = this.swipingAnalyzer.analyze(data.swiping);
    const usageAnalysis = this.usageAnalyzer.analyze(data.usage);
    const messagingAnalysis = this.messagingAnalyzer.analyze(data.messaging);
    const editingAnalysis = this.editingAnalyzer.analyze(data.profileEditing);

    // Weighted overall: Swiping 30%, Usage 25%, Messaging 30%, Editing 15%
    const overallScore = clamp(
      Math.round(
        swipingAnalysis.overallScore * 0.30 +
        usageAnalysis.overallScore * 0.25 +
        messagingAnalysis.overallScore * 0.30 +
        editingAnalysis.overallScore * 0.15
      ),
      0,
      100
    );

    const allRecs = [
      ...swipingAnalysis.recommendations,
      ...usageAnalysis.recommendations,
      ...messagingAnalysis.recommendations,
      ...editingAnalysis.recommendations,
    ].sort((a, b) => b.expectedImpact - a.expectedImpact);

    const topRecommendations = allRecs.slice(0, 10);

    const summary = this.generateSummary(
      overallScore,
      swipingAnalysis,
      usageAnalysis,
      messagingAnalysis,
      editingAnalysis
    );

    return {
      overallScore,
      swipingAnalysis,
      usageAnalysis,
      messagingAnalysis,
      editingAnalysis,
      topRecommendations,
      summary,
    };
  }

  private generateSummary(
    overall: number,
    swiping: SwipingAnalysis,
    usage: UsageAnalysis,
    messaging: MessagingAnalysis,
    editing: ProfileEditingAnalysis
  ): string {
    const parts: string[] = [];

    parts.push(`Overall Behavioral Score: ${overall}/100`);
    parts.push(`  Swiping: ${swiping.overallScore}/100`);
    parts.push(`  Usage: ${usage.overallScore}/100`);
    parts.push(`  Messaging: ${messaging.overallScore}/100`);
    parts.push(`  Profile Editing: ${editing.overallScore}/100`);

    if (swiping.penaltyRisk > 50) {
      parts.push('\nWARNING: High penalty risk from swiping behavior. Immediate correction recommended.');
    }

    if (usage.patternType.type === 'binge') {
      parts.push('\nWARNING: Binge usage pattern detected. Switch to consistent daily usage.');
    }

    const weakest = Math.min(
      swiping.overallScore,
      usage.overallScore,
      messaging.overallScore,
      editing.overallScore
    );

    if (weakest === swiping.overallScore) {
      parts.push('\nPriority: Swiping behavior needs the most improvement.');
    } else if (weakest === messaging.overallScore) {
      parts.push('\nPriority: Messaging quality is the biggest area for improvement.');
    } else if (weakest === usage.overallScore) {
      parts.push('\nPriority: Usage habits need optimization for consistency.');
    } else {
      parts.push('\nPriority: Profile editing strategy needs attention.');
    }

    return parts.join('\n');
  }
}
