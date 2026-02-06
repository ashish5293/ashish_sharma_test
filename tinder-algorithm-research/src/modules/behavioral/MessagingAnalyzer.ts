/**
 * Messaging Behavior Optimization Analyzer
 *
 * Analyzes communication habits to identify patterns associated
 * with higher desirability ranking and match retention.
 *
 * Research Goals:
 * - Identify communication habits associated with higher desirability ranking
 * - Optimize first message timing and quality
 * - Analyze response latency impact
 * - Maximize match retention and conversation success
 */

import {
  MessagingBehavior,
  ConversationMetrics,
  OptimizationRecommendation,
} from '../../models/types';
import { OPTIMAL_RANGES } from '../../config/defaults';
import {
  clamp,
  mean,
  proximityScore,
  standardDeviation,
} from '../../utils/math';

export interface MessagingAnalysis {
  overallScore: number;
  responseScore: number;
  initiationScore: number;
  qualityScore: number;
  retentionScore: number;
  engagementDepthScore: number;
  recommendations: OptimizationRecommendation[];
  breakdown: MessagingBreakdown;
}

export interface MessagingBreakdown {
  firstMessageTiming: { score: number; analysis: string };
  responsiveness: { score: number; analysis: string };
  messageQuality: { score: number; analysis: string };
  conversationDepth: { score: number; analysis: string };
  matchRetention: { score: number; analysis: string };
  unmatchRate: { score: number; analysis: string };
  replyRate: { score: number; analysis: string };
}

export class MessagingAnalyzer {
  /**
   * Perform comprehensive messaging behavior analysis
   */
  analyze(messaging: MessagingBehavior): MessagingAnalysis {
    const breakdown = this.buildBreakdown(messaging);

    const responseScore = this.scoreResponsiveness(messaging);
    const initiationScore = this.scoreInitiation(messaging);
    const qualityScore = this.scoreMessageQuality(messaging);
    const retentionScore = this.scoreRetention(messaging);
    const engagementDepthScore = this.scoreEngagementDepth(messaging);

    const overallScore = Math.round(
      responseScore * 0.20 +
      initiationScore * 0.15 +
      qualityScore * 0.25 +
      retentionScore * 0.20 +
      engagementDepthScore * 0.20
    );

    const recommendations = this.generateRecommendations(messaging, breakdown);

    return {
      overallScore: clamp(overallScore, 0, 100),
      responseScore,
      initiationScore,
      qualityScore,
      retentionScore,
      engagementDepthScore,
      recommendations,
      breakdown,
    };
  }

  /**
   * Score response behavior
   *
   * Quick but not instant responses signal genuine interest
   * without appearing desperate or automated.
   */
  private scoreResponsiveness(messaging: MessagingBehavior): number {
    const latencyRange = OPTIMAL_RANGES.messaging.responseLatencyMinutes;
    const latencyScore = proximityScore(
      messaging.averageResponseLatency,
      latencyRange
    );

    const replyScore = messaging.replyRate * 100;

    return Math.round(latencyScore * 0.6 + replyScore * 0.4);
  }

  /**
   * Score first message initiation behavior
   */
  private scoreInitiation(messaging: MessagingBehavior): number {
    const timingScore = proximityScore(
      messaging.averageFirstMessageDelay,
      OPTIMAL_RANGES.messaging.firstMessageDelayMinutes
    );

    // Check what percentage of conversations were self-initiated
    if (messaging.conversationHistory.length > 0) {
      const selfInitiated = messaging.conversationHistory.filter(
        c => c.initiatedBy === 'self'
      ).length;
      const initiationRate = selfInitiated / messaging.conversationHistory.length;

      // Initiating 50-70% of conversations is ideal
      const initiationScore = proximityScore(initiationRate, { min: 0.3, max: 0.8, optimal: 0.6 });
      return Math.round(timingScore * 0.5 + initiationScore * 0.5);
    }

    return Math.round(timingScore);
  }

  /**
   * Score message quality (length, originality, depth)
   */
  private scoreMessageQuality(messaging: MessagingBehavior): number {
    const lengthScore = proximityScore(
      messaging.averageMessageLength,
      OPTIMAL_RANGES.messaging.messageLength
    );

    const originalityScore = messaging.messageOriginality;

    return Math.round(lengthScore * 0.4 + originalityScore * 0.6);
  }

  /**
   * Score match retention
   */
  private scoreRetention(messaging: MessagingBehavior): number {
    // Low unmatch rate is good
    const unmatchScore = messaging.unmatchRate < 0.10 ? 95
      : messaging.unmatchRate < 0.20 ? 75
      : messaging.unmatchRate < 0.30 ? 55
      : messaging.unmatchRate < 0.50 ? 35
      : 15;

    // Match retention duration
    const retentionScore = messaging.matchRetentionDuration >= 14 ? 90
      : messaging.matchRetentionDuration >= 7 ? 70
      : messaging.matchRetentionDuration >= 3 ? 50
      : 25;

    return Math.round(unmatchScore * 0.5 + retentionScore * 0.5);
  }

  /**
   * Score engagement depth
   */
  private scoreEngagementDepth(messaging: MessagingBehavior): number {
    const depthScore = proximityScore(
      messaging.conversationDepth,
      OPTIMAL_RANGES.messaging.conversationDepth
    );

    // Check active conversation ratio
    if (messaging.conversationHistory.length > 0) {
      const activeConvos = messaging.conversationHistory.filter(c => c.isActive).length;
      const activeRatio = activeConvos / messaging.conversationHistory.length;
      const activeScore = activeRatio * 100;

      return Math.round(depthScore * 0.6 + activeScore * 0.4);
    }

    return Math.round(depthScore);
  }

  /**
   * Build complete breakdown
   */
  private buildBreakdown(messaging: MessagingBehavior): MessagingBreakdown {
    const optTiming = OPTIMAL_RANGES.messaging.firstMessageDelayMinutes;
    const optLatency = OPTIMAL_RANGES.messaging.responseLatencyMinutes;
    const optLength = OPTIMAL_RANGES.messaging.messageLength;
    const optDepth = OPTIMAL_RANGES.messaging.conversationDepth;

    return {
      firstMessageTiming: {
        score: Math.round(proximityScore(
          messaging.averageFirstMessageDelay,
          optTiming
        )),
        analysis: `Average first message delay: ${messaging.averageFirstMessageDelay.toFixed(0)} min. ` +
          `Optimal: ${optTiming.min}-${optTiming.max} min. ` +
          (messaging.averageFirstMessageDelay < optTiming.min
            ? 'Responding too quickly may appear desperate.'
            : messaging.averageFirstMessageDelay > optTiming.max
            ? 'Delayed first messages reduce match engagement.'
            : 'Good timing - shows interest without eagerness.'),
      },
      responsiveness: {
        score: Math.round(proximityScore(
          messaging.averageResponseLatency,
          optLatency
        )),
        analysis: `Average response time: ${messaging.averageResponseLatency.toFixed(0)} min. ` +
          `Optimal: ${optLatency.min}-${optLatency.max} min.`,
      },
      messageQuality: {
        score: this.scoreMessageQuality(messaging),
        analysis: `Average message length: ${messaging.averageMessageLength.toFixed(0)} chars. ` +
          `Originality: ${messaging.messageOriginality}/100. ` +
          `Optimal length: ${optLength.min}-${optLength.max} chars.`,
      },
      conversationDepth: {
        score: Math.round(proximityScore(
          messaging.conversationDepth,
          optDepth
        )),
        analysis: `Average conversation depth: ${messaging.conversationDepth.toFixed(1)} messages. ` +
          `Optimal: ${optDepth.min}-${optDepth.max} messages.`,
      },
      matchRetention: {
        score: this.scoreRetention(messaging),
        analysis: `Average match retention: ${messaging.matchRetentionDuration.toFixed(0)} days. ` +
          (messaging.matchRetentionDuration >= 7
            ? 'Good retention indicates quality interactions.'
            : 'Short retention may signal conversation quality issues.'),
      },
      unmatchRate: {
        score: clamp(Math.round(100 - messaging.unmatchRate * 200), 0, 100),
        analysis: `Unmatch rate: ${(messaging.unmatchRate * 100).toFixed(1)}%. ` +
          (messaging.unmatchRate > 0.30
            ? 'High unmatch rate is a strong negative signal.'
            : messaging.unmatchRate > 0.15
            ? 'Moderate unmatch rate - room for improvement.'
            : 'Low unmatch rate - good conversation quality.'),
      },
      replyRate: {
        score: Math.round(messaging.replyRate * 100),
        analysis: `Reply rate: ${(messaging.replyRate * 100).toFixed(1)}%. ` +
          (messaging.replyRate > 0.60
            ? 'Excellent reply rate indicates strong message quality.'
            : messaging.replyRate > 0.30
            ? 'Average reply rate - message quality improvement may help.'
            : 'Low reply rate - significant message strategy improvement needed.'),
      },
    };
  }

  /**
   * Generate messaging optimization recommendations
   */
  private generateRecommendations(
    messaging: MessagingBehavior,
    breakdown: MessagingBreakdown
  ): OptimizationRecommendation[] {
    const recs: OptimizationRecommendation[] = [];

    if (messaging.replyRate < 0.30) {
      recs.push({
        id: 'msg-quality',
        category: 'messaging',
        priority: 'critical',
        title: 'Improve Message Quality',
        description: 'Low reply rate indicates messages are not engaging matches.',
        expectedImpact: 80,
        effort: 25,
        rationale: 'Message quality directly impacts conversation success, which feeds back into desirability scoring.',
        actionItems: [
          'Reference something specific from the match\'s profile',
          'Ask open-ended questions that are easy to respond to',
          'Keep first messages 50-100 characters',
          'Avoid generic openers like "hey" or "how are you"',
          'Use humor when natural - don\'t force it',
        ],
        relatedMetrics: ['engagementScore', 'matchRetention', 'conversationDepth'],
        riskLevel: 'none',
      });
    }

    if (messaging.averageFirstMessageDelay > OPTIMAL_RANGES.messaging.firstMessageDelayMinutes.max) {
      recs.push({
        id: 'msg-timing',
        category: 'messaging',
        priority: 'high',
        title: 'Send First Messages Sooner',
        description: 'Delayed first messages reduce engagement probability.',
        expectedImpact: 55,
        effort: 10,
        rationale: 'Match interest decays over time. Messaging within 30-60 minutes maximizes response rate.',
        actionItems: [
          'Enable match notifications',
          'Aim to message new matches within 30 minutes to 2 hours',
          'Have a few personalized opener templates ready',
        ],
        relatedMetrics: ['replyRate', 'matchRetention'],
        riskLevel: 'none',
      });
    }

    if (messaging.unmatchRate > 0.25) {
      recs.push({
        id: 'msg-unmatch',
        category: 'messaging',
        priority: 'high',
        title: 'Reduce Unmatch Rate',
        description: `Unmatch rate of ${(messaging.unmatchRate * 100).toFixed(0)}% is high. This likely impacts desirability score.`,
        expectedImpact: 65,
        effort: 20,
        rationale: 'High unmatch rates signal to the algorithm that your interactions are low quality.',
        actionItems: [
          'Be more selective in who you message (quality over quantity)',
          'Avoid controversial or overly forward messages',
          'Maintain conversation momentum with follow-up questions',
          'Don\'t let conversations die - either engage or unmatch yourself first',
        ],
        relatedMetrics: ['engagementScore', 'trustScore'],
        riskLevel: 'none',
      });
    }

    if (messaging.conversationDepth < OPTIMAL_RANGES.messaging.conversationDepth.min) {
      recs.push({
        id: 'msg-depth',
        category: 'messaging',
        priority: 'medium',
        title: 'Deepen Conversations',
        description: 'Conversations are ending too quickly.',
        expectedImpact: 50,
        effort: 20,
        rationale: 'Longer, higher quality conversations signal successful interactions to the algorithm.',
        actionItems: [
          'Ask follow-up questions to extend conversations',
          'Share relevant personal stories and experiences',
          'Move conversations forward with specific plans or topics',
          'Be genuinely curious about the other person',
        ],
        relatedMetrics: ['engagementScore', 'conversationDepth'],
        riskLevel: 'none',
      });
    }

    if (messaging.averageMessageLength < OPTIMAL_RANGES.messaging.messageLength.min) {
      recs.push({
        id: 'msg-length',
        category: 'messaging',
        priority: 'medium',
        title: 'Write More Substantive Messages',
        description: 'Messages are too short to generate meaningful engagement.',
        expectedImpact: 40,
        effort: 10,
        rationale: 'Very short messages ("hey", "what\'s up") have dramatically lower response rates.',
        actionItems: [
          'Aim for 50-100 character messages',
          'Include a statement and a question in each message',
          'Reference shared interests or profile details',
        ],
        relatedMetrics: ['replyRate', 'conversationDepth'],
        riskLevel: 'none',
      });
    }

    return recs.sort((a, b) => b.expectedImpact - a.expectedImpact);
  }
}
