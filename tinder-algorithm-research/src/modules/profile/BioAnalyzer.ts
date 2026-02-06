/**
 * Bio & Personality Signal Analyzer
 *
 * Evaluates bio content for readability, sentiment, humor,
 * conversation hook potential, and spam detection to determine
 * whether the algorithm rewards perceived effort and authenticity.
 *
 * Research Goals:
 * - Evaluate whether algorithm rewards perceived effort and authenticity
 * - Identify optimal bio length, tone, and structure
 * - Detect and flag spam-like bio patterns
 * - Score conversation hook potential
 */

import {
  BioProfile,
  OptimizationRecommendation,
} from '../../models/types';
import { OPTIMAL_RANGES } from '../../config/defaults';
import { clamp, proximityScore } from '../../utils/math';

export interface BioAnalysis {
  overallScore: number;           // 0-100
  lengthScore: number;            // 0-100
  readabilityScore: number;       // 0-100
  sentimentScore: number;         // 0-100
  hookScore: number;              // 0-100
  authenticityScore: number;      // 0-100
  spamRiskScore: number;          // 0-100 (higher = more spam-like)
  recommendations: OptimizationRecommendation[];
  breakdown: BioBreakdown;
}

export interface BioBreakdown {
  length: { score: number; analysis: string };
  readability: { score: number; analysis: string };
  sentiment: { score: number; analysis: string };
  humor: { score: number; analysis: string };
  conversationHooks: { score: number; analysis: string };
  uniqueness: { score: number; analysis: string };
  spamDetection: { score: number; analysis: string };
  structure: { score: number; analysis: string };
}

export class BioAnalyzer {
  // Common spam/low-effort bio patterns
  private static readonly SPAM_PATTERNS = [
    /just ask/i,
    /ask me anything/i,
    /here for a good time/i,
    /swipe right/i,
    /looking for fun/i,
    /not here for hookups/i,
    /add me on (snap|insta)/i,
    /follow me/i,
    /\b(6|six).?(foot|feet|ft)\b/i,  // Height-only bios
    /^\d+.?(cm|ft|"|')/i,
    /^\.+$/,                           // Just dots
    /^emoji/i,
  ];

  // Positive conversation hook patterns
  private static readonly HOOK_PATTERNS = [
    /if you.*(?:let's|we should|we could)/i,
    /tell me about/i,
    /what's your (?:favorite|take on)/i,
    /unpopular opinion/i,
    /fun fact/i,
    /currently (?:obsessed with|reading|watching|into)/i,
    /(?:best|worst) .* story/i,
    /looking for .* partner/i,
    /\?/,                              // Contains a question
  ];

  // Positive humor indicators
  private static readonly HUMOR_INDICATORS = [
    /(?:😂|😄|🤣|😜|😏|🙃)/,
    /lol|haha|heh/i,
    /pros?:.*cons?:/is,
    /ironically/i,
    /plot twist/i,
    /spoiler alert/i,
    /not gonna lie/i,
    /somehow/i,
  ];

  /**
   * Perform comprehensive bio analysis
   */
  analyze(bio: BioProfile): BioAnalysis {
    const breakdown = this.buildBreakdown(bio);

    const lengthScore = this.scoreLength(bio);
    const readabilityScore = this.scoreReadability(bio);
    const sentimentScore = this.scoreSentiment(bio);
    const hookScore = this.scoreConversationHooks(bio);
    const authenticityScore = this.scoreAuthenticity(bio);
    const spamRiskScore = this.detectSpamRisk(bio);

    const overallScore = Math.round(
      lengthScore * 0.15 +
      readabilityScore * 0.15 +
      sentimentScore * 0.10 +
      hookScore * 0.25 +
      authenticityScore * 0.20 +
      (100 - spamRiskScore) * 0.15 // Invert spam: lower spam = better
    );

    const recommendations = this.generateRecommendations(bio, breakdown);

    return {
      overallScore: clamp(overallScore, 0, 100),
      lengthScore,
      readabilityScore,
      sentimentScore,
      hookScore,
      authenticityScore,
      spamRiskScore,
      recommendations,
      breakdown,
    };
  }

  /**
   * Score bio length against optimal range
   */
  private scoreLength(bio: BioProfile): number {
    if (bio.length === 0) return 0;
    return Math.round(proximityScore(bio.length, OPTIMAL_RANGES.bio.length));
  }

  /**
   * Score readability
   */
  private scoreReadability(bio: BioProfile): number {
    if (bio.length === 0) return 0;
    // Readability score on Flesch scale: 60-80 is ideal for casual context
    const target = OPTIMAL_RANGES.bio.readabilityTarget;
    const distance = Math.abs(bio.readabilityScore - target);
    return clamp(Math.round(100 - distance), 0, 100);
  }

  /**
   * Score sentiment - mildly positive is ideal
   */
  private scoreSentiment(bio: BioProfile): number {
    if (bio.length === 0) return 50;
    const target = OPTIMAL_RANGES.bio.sentimentTarget;
    const distance = Math.abs(bio.sentimentScore - target);

    // Negative sentiment is worse than overly positive
    if (bio.sentimentScore < -0.2) return 20;
    if (bio.sentimentScore < 0) return 40;
    if (distance < 0.2) return 95;
    if (distance < 0.4) return 75;
    return 55;
  }

  /**
   * Score conversation hook potential
   */
  private scoreConversationHooks(bio: BioProfile): number {
    if (bio.length === 0) return 0;

    let hookScore = bio.hookStrength;

    // Check for hook patterns in text
    const hookMatches = BioAnalyzer.HOOK_PATTERNS.filter(p => p.test(bio.text)).length;
    hookScore = Math.max(hookScore, hookMatches * 25);

    // Questions are strong hooks
    const questionCount = (bio.text.match(/\?/g) || []).length;
    if (questionCount > 0) hookScore += 15;
    if (questionCount > 1) hookScore += 10;

    // Specific interests mentioned
    const specificInterests = bio.keywords.length;
    hookScore += Math.min(specificInterests * 5, 20);

    return clamp(Math.round(hookScore), 0, 100);
  }

  /**
   * Score perceived authenticity
   */
  private scoreAuthenticity(bio: BioProfile): number {
    if (bio.length === 0) return 10;

    let score = 50; // baseline

    // Length indicates effort
    if (bio.length >= 50) score += 10;
    if (bio.length >= 100) score += 10;
    if (bio.length >= 150) score += 5;

    // Low spam = authentic
    if (bio.spamLikelihood < 20) score += 15;
    else if (bio.spamLikelihood > 60) score -= 20;

    // Humor is authentic
    if (bio.humorIndicators > 30) score += 10;

    // Positive but not fake sentiment
    if (bio.sentimentScore > 0 && bio.sentimentScore < 0.7) score += 10;

    // Specific keywords indicate genuine content
    if (bio.keywords.length >= 3) score += 10;

    return clamp(score, 0, 100);
  }

  /**
   * Detect spam risk level
   */
  private detectSpamRisk(bio: BioProfile): number {
    if (bio.length === 0) return 50; // Empty bio is moderate risk

    let risk = bio.spamLikelihood;

    // Check against known spam patterns
    const spamMatches = BioAnalyzer.SPAM_PATTERNS.filter(p => p.test(bio.text)).length;
    risk = Math.max(risk, spamMatches * 20);

    // Very short bios are spam-adjacent
    if (bio.length < 10) risk += 30;
    else if (bio.length < 25) risk += 15;

    // All caps
    const capsRatio = (bio.text.match(/[A-Z]/g) || []).length / Math.max(bio.text.length, 1);
    if (capsRatio > 0.5 && bio.length > 10) risk += 20;

    // Excessive emojis
    const emojiCount = (bio.text.match(/[\u{1F300}-\u{1F9FF}]/gu) || []).length;
    if (emojiCount > bio.length * 0.3) risk += 15;

    return clamp(Math.round(risk), 0, 100);
  }

  /**
   * Analyze bio structure
   */
  private analyzeStructure(bio: BioProfile): { score: number; analysis: string } {
    if (bio.length === 0) {
      return { score: 0, analysis: 'Bio is empty. Any content is better than none.' };
    }

    const hasLineBreaks = bio.text.includes('\n');
    const hasPunctuation = /[.!?]/.test(bio.text);
    const hasEmojis = /[\u{1F300}-\u{1F9FF}]/u.test(bio.text);
    const sentenceCount = (bio.text.match(/[.!?]+/g) || []).length;

    let score = 50;
    const features: string[] = [];

    if (hasLineBreaks) {
      score += 15;
      features.push('uses line breaks for readability');
    }
    if (hasPunctuation) {
      score += 10;
      features.push('proper punctuation');
    }
    if (hasEmojis && (bio.text.match(/[\u{1F300}-\u{1F9FF}]/gu) || []).length <= 5) {
      score += 10;
      features.push('tasteful emoji usage');
    }
    if (sentenceCount >= 2 && sentenceCount <= 5) {
      score += 15;
      features.push('good sentence count');
    }

    const analysis = features.length > 0
      ? `Bio structure: ${features.join(', ')}.`
      : 'Bio structure could be improved with better formatting.';

    return { score: clamp(score, 0, 100), analysis };
  }

  /**
   * Build complete breakdown
   */
  private buildBreakdown(bio: BioProfile): BioBreakdown {
    return {
      length: {
        score: this.scoreLength(bio),
        analysis: bio.length === 0
          ? 'Bio is empty.'
          : `Bio length: ${bio.length} characters. Optimal: ${OPTIMAL_RANGES.bio.length.min}-${OPTIMAL_RANGES.bio.length.max}.`,
      },
      readability: {
        score: this.scoreReadability(bio),
        analysis: `Readability score: ${bio.readabilityScore}. Target: ${OPTIMAL_RANGES.bio.readabilityTarget} (conversational tone).`,
      },
      sentiment: {
        score: this.scoreSentiment(bio),
        analysis: `Sentiment: ${bio.sentimentScore.toFixed(2)}. ${bio.sentimentScore > 0 ? 'Positive' : bio.sentimentScore < 0 ? 'Negative' : 'Neutral'} tone detected.`,
      },
      humor: {
        score: bio.humorIndicators,
        analysis: bio.humorIndicators > 50
          ? 'Strong humor signals detected. Humor is a positive differentiator.'
          : bio.humorIndicators > 20
          ? 'Some humor detected. Consider adding more personality and wit.'
          : 'Low humor detected. Light humor can significantly improve engagement.',
      },
      conversationHooks: {
        score: this.scoreConversationHooks(bio),
        analysis: bio.hookStrength > 60
          ? 'Strong conversation hooks present. Easy for matches to start conversations.'
          : 'Weak conversation hooks. Add questions or specific talking points.',
      },
      uniqueness: {
        score: this.scoreAuthenticity(bio),
        analysis: bio.spamLikelihood < 20
          ? 'Bio appears unique and authentic.'
          : 'Bio may contain generic or overused phrases.',
      },
      spamDetection: {
        score: 100 - this.detectSpamRisk(bio),
        analysis: bio.spamLikelihood > 50
          ? 'High spam risk detected. Bio may be algorithmically penalized.'
          : 'Low spam risk. Bio content appears genuine.',
      },
      structure: this.analyzeStructure(bio),
    };
  }

  /**
   * Generate bio optimization recommendations
   */
  private generateRecommendations(bio: BioProfile, breakdown: BioBreakdown): OptimizationRecommendation[] {
    const recs: OptimizationRecommendation[] = [];

    if (bio.length === 0) {
      recs.push({
        id: 'bio-empty',
        category: 'profile',
        priority: 'critical',
        title: 'Write a Bio',
        description: 'An empty bio signals low effort and severely limits matching potential.',
        expectedImpact: 75,
        effort: 20,
        rationale: 'Profiles with bios receive significantly more matches. A bio demonstrates investment and provides conversation material.',
        actionItems: [
          'Write 100-200 characters describing interests and personality',
          'Include at least one conversation hook or question',
          'Keep tone positive and approachable',
          'Show personality through specifics, not generics',
        ],
        relatedMetrics: ['profileQuality', 'matchRate', 'messageReplyRate'],
        riskLevel: 'none',
      });
      return recs;
    }

    if (breakdown.conversationHooks.score < 50) {
      recs.push({
        id: 'bio-hooks',
        category: 'profile',
        priority: 'high',
        title: 'Add Conversation Hooks',
        description: 'Bio lacks easy conversation starters. Matches need something to respond to.',
        expectedImpact: 65,
        effort: 15,
        rationale: 'Bios with clear hooks (questions, specific interests, fun facts) generate more first messages from matches.',
        actionItems: [
          'Add a question that invites a response',
          'Mention specific interests or hobbies',
          'Include a "tell me about" or "debate me on" prompt',
          'Reference a current show, book, or activity',
        ],
        relatedMetrics: ['messageReplyRate', 'conversationDepth'],
        riskLevel: 'none',
      });
    }

    if (breakdown.spamDetection.score < 50) {
      recs.push({
        id: 'bio-spam',
        category: 'profile',
        priority: 'high',
        title: 'Remove Generic/Spam-Like Content',
        description: 'Bio contains patterns commonly associated with low-quality profiles.',
        expectedImpact: 55,
        effort: 15,
        rationale: 'Spam-like bios may trigger algorithmic suppression and reduce profile credibility.',
        actionItems: [
          'Remove "just ask" or "swipe right" type phrases',
          'Replace generic statements with specific ones',
          'Avoid requesting social media follows',
          'Write in your own authentic voice',
        ],
        relatedMetrics: ['profileQuality', 'trustScore'],
        riskLevel: 'none',
      });
    }

    if (bio.length < OPTIMAL_RANGES.bio.length.min) {
      recs.push({
        id: 'bio-length',
        category: 'profile',
        priority: 'medium',
        title: 'Expand Bio Content',
        description: `Bio is ${bio.length} characters. Aim for ${OPTIMAL_RANGES.bio.length.optimal} for optimal engagement.`,
        expectedImpact: 40,
        effort: 10,
        rationale: 'Longer bios (within reason) signal more effort and provide more matching material.',
        actionItems: [
          'Add 1-2 more sentences about interests',
          'Include what you\'re looking for',
          'Add a fun or unusual fact about yourself',
        ],
        relatedMetrics: ['profileQuality', 'matchRate'],
        riskLevel: 'none',
      });
    }

    if (breakdown.humor.score < 30) {
      recs.push({
        id: 'bio-humor',
        category: 'profile',
        priority: 'medium',
        title: 'Add Humor or Personality',
        description: 'Bio lacks personality signals. Humor is a strong differentiator in dating profiles.',
        expectedImpact: 45,
        effort: 20,
        rationale: 'Humor signals intelligence, confidence, and social skills - all high-value traits.',
        actionItems: [
          'Add a witty observation or self-deprecating joke',
          'Use a fun format (pros/cons list, fake review, etc.)',
          'Reference something topical or relatable',
        ],
        relatedMetrics: ['matchRate', 'messageReplyRate'],
        riskLevel: 'low',
      });
    }

    return recs.sort((a, b) => b.expectedImpact - a.expectedImpact);
  }
}
