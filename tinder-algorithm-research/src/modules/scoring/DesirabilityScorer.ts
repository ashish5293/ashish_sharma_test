/**
 * Desirability / Popularity Scoring Model
 *
 * Approximates Tinder's internal scoring metrics by combining
 * profile quality, behavioral health, engagement success, and
 * popularity signals into a composite desirability score.
 *
 * Research Goals:
 * - Approximate Tinder's internal scoring metrics
 * - Model like-to-view, match-to-like, and conversation success rates
 * - Track incoming interest from high-performing profiles
 * - Monitor profile dwell time and super-like frequency
 */

import {
  DesirabilityScore,
  DesirabilityComponents,
  ScoreSnapshot,
  ScoreTier,
  ProfileData,
  BehavioralData,
  ExposureMetrics,
  MatchingMetrics,
  EngagementMetrics,
  ScoringConfig,
  BoostType,
  PenaltyType,
  MetricTrend,
} from '../../models/types';
import { DEFAULT_SCORING_CONFIG } from '../../config/defaults';
import {
  clamp,
  weightedAverage,
  mean,
  exponentialMovingAverage,
  applyDecay,
} from '../../utils/math';
import {
  buildDesirabilityScore,
  determineTier,
  determineMetricTrend,
  normalizeScore,
  applyMultiplier,
} from '../../utils/scoring';

export interface DesirabilityReport {
  score: DesirabilityScore;
  componentBreakdown: ComponentBreakdown;
  activeBoosts: ActiveBoost[];
  activePenalties: ActivePenalty[];
  projectedScore: number;            // Where score is heading
  recommendations: string[];
}

export interface ComponentBreakdown {
  profileQuality: { score: number; weight: number; details: string };
  photoAttractiveness: { score: number; weight: number; details: string };
  behavioralHealth: { score: number; weight: number; details: string };
  engagementSuccess: { score: number; weight: number; details: string };
  trustCredibility: { score: number; weight: number; details: string };
  popularitySignals: { score: number; weight: number; details: string };
}

export interface ActiveBoost {
  type: BoostType;
  multiplier: number;
  remainingDays: number;
  description: string;
}

export interface ActivePenalty {
  type: PenaltyType;
  factor: number;
  severity: 'mild' | 'moderate' | 'severe';
  description: string;
  remediation: string;
}

export class DesirabilityScorer {
  private config: ScoringConfig;
  private scoreHistory: ScoreSnapshot[] = [];

  constructor(config?: Partial<ScoringConfig>) {
    this.config = { ...DEFAULT_SCORING_CONFIG, ...config };
  }

  /**
   * Calculate comprehensive desirability score
   */
  calculateScore(
    profile: ProfileData,
    behavior: BehavioralData,
    exposure: ExposureMetrics,
    matching: MatchingMetrics,
    engagement: EngagementMetrics
  ): DesirabilityReport {
    // Calculate individual components (0-100 scale)
    const components = this.calculateComponents(
      profile, behavior, exposure, matching, engagement
    );

    // Build composite score
    const score = buildDesirabilityScore(
      components,
      this.config.weights as unknown as Record<string, number>,
      this.scoreHistory
    );

    // Detect active boosts
    const activeBoosts = this.detectBoosts(profile, behavior);

    // Detect active penalties
    const activePenalties = this.detectPenalties(behavior);

    // Apply boosts and penalties
    let adjustedScore = score.overall;
    for (const boost of activeBoosts) {
      adjustedScore = applyMultiplier(adjustedScore, boost.multiplier);
    }
    for (const penalty of activePenalties) {
      adjustedScore = applyMultiplier(adjustedScore, penalty.factor);
    }

    // Apply inactivity decay
    const hoursSinceActive = profile.lastActive
      ? (Date.now() - profile.lastActive.getTime()) / (1000 * 60 * 60)
      : 0;

    if (hoursSinceActive > 24) {
      const daysSinceActive = hoursSinceActive / 24;
      adjustedScore = Math.round(
        applyDecay(adjustedScore, daysSinceActive, this.config.decayRate)
      );
    }

    score.overall = clamp(adjustedScore, 0, 1000);
    score.tier = determineTier(score.overall, this.config.tierThresholds);

    // Record snapshot
    const snapshot: ScoreSnapshot = {
      timestamp: new Date(),
      score: score.overall,
      tier: score.tier,
    };
    this.scoreHistory.push(snapshot);

    // Calculate projected score
    const projectedScore = this.projectScore(score.overall, activeBoosts, activePenalties);

    // Generate component breakdown
    const componentBreakdown = this.buildComponentBreakdown(components);

    // Generate recommendations
    const recommendations = this.generateRecommendations(
      components, activeBoosts, activePenalties, score.tier
    );

    return {
      score,
      componentBreakdown,
      activeBoosts,
      activePenalties,
      projectedScore,
      recommendations,
    };
  }

  /**
   * Calculate individual scoring components
   */
  private calculateComponents(
    profile: ProfileData,
    behavior: BehavioralData,
    exposure: ExposureMetrics,
    matching: MatchingMetrics,
    engagement: EngagementMetrics
  ): DesirabilityComponents {
    return {
      profileQuality: this.scoreProfileQuality(profile),
      photoScore: this.scorePhotos(profile),
      behaviorScore: this.scoreBehavior(behavior),
      engagementScore: this.scoreEngagement(matching, engagement),
      trustScore: this.scoreTrust(profile, behavior),
      popularityScore: this.scorePopularity(exposure, matching),
    };
  }

  /**
   * Score profile quality (completeness, verification, effort)
   */
  private scoreProfileQuality(profile: ProfileData): number {
    let score = 0;

    // Bio completeness
    if (profile.bio.length > 0) score += 15;
    if (profile.bio.length >= 50) score += 10;
    if (profile.bio.length >= 100) score += 5;

    // Photo count
    const photoCount = profile.photos.totalCount;
    if (photoCount >= 3) score += 15;
    if (photoCount >= 5) score += 10;
    if (photoCount >= 7) score += 5;

    // Demographics filled
    if (profile.demographics.profession) score += 10;
    if (profile.demographics.education) score += 5;
    if (profile.demographics.heightDisplayed) score += 5;

    // Verification
    if (profile.verification.isVerified) score += 15;
    if (profile.verification.linkedAccounts.length > 0) score += 5;

    return clamp(score, 0, 100);
  }

  /**
   * Score photo quality signals
   */
  private scorePhotos(profile: ProfileData): number {
    const photos = profile.photos.photos;
    if (photos.length === 0) return 0;

    const avgQuality = mean(photos.map(p => p.quality.overallScore));
    const diversity = new Set(photos.map(p => p.category)).size;
    const diversityBonus = Math.min(diversity * 5, 20);

    // First photo weight
    const firstPhoto = photos.find(p => p.position === 0);
    const firstPhotoBonus = firstPhoto ? firstPhoto.quality.overallScore * 0.2 : 0;

    return clamp(Math.round(avgQuality * 0.6 + diversityBonus + firstPhotoBonus), 0, 100);
  }

  /**
   * Score behavioral health
   */
  private scoreBehavior(behavior: BehavioralData): number {
    const swipe = behavior.swiping;
    const usage = behavior.usage;

    let score = 50; // baseline

    // Selectiveness
    if (swipe.rightSwipeRatio >= 0.20 && swipe.rightSwipeRatio <= 0.50) score += 20;
    else if (swipe.rightSwipeRatio > 0.70) score -= 20;

    // Consistency
    if (usage.activityConsistencyScore > 70) score += 15;
    else if (usage.activityConsistencyScore < 30) score -= 10;

    // Dwell time
    if (swipe.averageDwellTime >= 2 && swipe.averageDwellTime <= 8) score += 10;
    else if (swipe.averageDwellTime < 1) score -= 15;

    // Binge detection
    if (usage.bingeDetected) score -= 15;

    return clamp(score, 0, 100);
  }

  /**
   * Score engagement success
   */
  private scoreEngagement(matching: MatchingMetrics, engagement: EngagementMetrics): number {
    let score = 0;

    // Match rate
    if (matching.matchRate >= 0.15) score += 30;
    else if (matching.matchRate >= 0.05) score += 20;
    else if (matching.matchRate >= 0.02) score += 10;

    // Reply rate
    score += normalizeScore(engagement.messageReplyRate, 0, 1) * 0.2;

    // Conversation depth
    score += normalizeScore(engagement.averageConversationLength, 0, 20) * 0.15;

    // Match retention
    score += normalizeScore(engagement.matchRetentionRate, 0, 1) * 0.15;

    // Low unmatch frequency is good
    const unmatchPenalty = Math.min(engagement.unmatchFrequency * 5, 20);
    score -= unmatchPenalty;

    // Match quality
    score += matching.matchQualityScore * 0.2;

    return clamp(Math.round(score), 0, 100);
  }

  /**
   * Score trust and credibility
   */
  private scoreTrust(profile: ProfileData, behavior: BehavioralData): number {
    const trust = behavior.trustSignals;
    let score = 30; // baseline

    if (profile.verification.isVerified) score += 25;
    score += trust.deviceConsistency * 0.15;
    score += trust.locationStability * 0.10;

    if (trust.vpnDetected) score -= 15;
    if (trust.accountResets > 2) score -= 20;
    if (trust.reportCount > 0) score -= trust.reportCount * 10;
    if (trust.suspiciousActivityFlags > 0) score -= trust.suspiciousActivityFlags * 15;

    // Account age bonus (older accounts that are stable are more trusted)
    if (trust.accountAge > 180) score += 10;
    else if (trust.accountAge > 90) score += 5;

    return clamp(Math.round(score), 0, 100);
  }

  /**
   * Score popularity signals
   */
  private scorePopularity(exposure: ExposureMetrics, matching: MatchingMetrics): number {
    let score = 0;

    // Incoming like rate (likes per estimated view)
    score += normalizeScore(matching.incomingLikeRate, 0, 0.30) * 0.4;

    // High-value exposure
    score += normalizeScore(exposure.highValueExposureRate, 0, 1) * 0.3;

    // Match consistency
    score += normalizeScore(matching.matchConsistency, 0, 100) * 0.3;

    return clamp(Math.round(score), 0, 100);
  }

  /**
   * Detect active algorithm boosts
   */
  private detectBoosts(profile: ProfileData, behavior: BehavioralData): ActiveBoost[] {
    const boosts: ActiveBoost[] = [];
    const accountAgeDays = (Date.now() - profile.createdAt.getTime()) / (1000 * 60 * 60 * 24);

    // New account boost
    if (accountAgeDays <= 3) {
      boosts.push({
        type: BoostType.NEW_ACCOUNT,
        multiplier: this.config.boostMultipliers[BoostType.NEW_ACCOUNT],
        remainingDays: Math.ceil(3 - accountAgeDays),
        description: 'New account boost - maximum visibility period',
      });
    } else if (accountAgeDays <= 10) {
      boosts.push({
        type: BoostType.NEW_ACCOUNT,
        multiplier: 1.8,
        remainingDays: Math.ceil(10 - accountAgeDays),
        description: 'New account elevated exposure - calibration period',
      });
    }

    // Verification boost
    if (profile.verification.isVerified && profile.verification.verifiedAt) {
      const daysSinceVerification = (Date.now() - profile.verification.verifiedAt.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceVerification <= 7) {
        boosts.push({
          type: BoostType.VERIFICATION,
          multiplier: this.config.boostMultipliers[BoostType.VERIFICATION],
          remainingDays: Math.ceil(7 - daysSinceVerification),
          description: 'Recent verification boost',
        });
      }
    }

    // Photo upload boost
    const recentPhotoUploads = profile.photos.photos.filter(p => {
      const daysSince = (Date.now() - p.uploadedAt.getTime()) / (1000 * 60 * 60 * 24);
      return daysSince <= 3;
    });
    if (recentPhotoUploads.length > 0) {
      boosts.push({
        type: BoostType.PHOTO_UPLOAD,
        multiplier: this.config.boostMultipliers[BoostType.PHOTO_UPLOAD],
        remainingDays: 2,
        description: `New photo(s) uploaded - re-evaluation boost`,
      });
    }

    return boosts;
  }

  /**
   * Detect active algorithm penalties
   */
  private detectPenalties(behavior: BehavioralData): ActivePenalty[] {
    const penalties: ActivePenalty[] = [];

    // Mass swiping penalty
    if (behavior.swiping.rightSwipeRatio > 0.70) {
      penalties.push({
        type: PenaltyType.MASS_SWIPING,
        factor: this.config.penaltyFactors[PenaltyType.MASS_SWIPING],
        severity: behavior.swiping.rightSwipeRatio > 0.85 ? 'severe' : 'moderate',
        description: `Right swipe ratio ${(behavior.swiping.rightSwipeRatio * 100).toFixed(0)}% exceeds threshold`,
        remediation: 'Reduce right swipe ratio to 30-40% by being more selective',
      });
    }

    // Inactivity penalty
    if (behavior.usage.longestInactivityGap > 7) {
      penalties.push({
        type: PenaltyType.LONG_INACTIVITY,
        factor: this.config.penaltyFactors[PenaltyType.LONG_INACTIVITY],
        severity: behavior.usage.longestInactivityGap > 14 ? 'severe' : 'moderate',
        description: `Extended inactivity detected (${behavior.usage.longestInactivityGap} days)`,
        remediation: 'Maintain daily activity even if brief',
      });
    }

    // High unmatch rate
    if (behavior.messaging.unmatchRate > 0.30) {
      penalties.push({
        type: PenaltyType.HIGH_UNMATCH_RATE,
        factor: this.config.penaltyFactors[PenaltyType.HIGH_UNMATCH_RATE],
        severity: behavior.messaging.unmatchRate > 0.50 ? 'severe' : 'moderate',
        description: `High unmatch rate ${(behavior.messaging.unmatchRate * 100).toFixed(0)}%`,
        remediation: 'Improve message quality and match selection to reduce unmatches',
      });
    }

    // Account resets
    if (behavior.trustSignals.accountResets > 2) {
      penalties.push({
        type: PenaltyType.FREQUENT_RESETS,
        factor: this.config.penaltyFactors[PenaltyType.FREQUENT_RESETS],
        severity: 'severe',
        description: `${behavior.trustSignals.accountResets} account resets detected`,
        remediation: 'Stop resetting account. Build credibility on current account.',
      });
    }

    // Suspicious device
    if (behavior.trustSignals.vpnDetected || behavior.trustSignals.suspiciousActivityFlags > 0) {
      penalties.push({
        type: PenaltyType.SUSPICIOUS_DEVICE,
        factor: this.config.penaltyFactors[PenaltyType.SUSPICIOUS_DEVICE],
        severity: 'moderate',
        description: 'Suspicious device or network activity detected',
        remediation: 'Use consistent device and network. Avoid VPNs while using the app.',
      });
    }

    return penalties;
  }

  /**
   * Project where score is heading based on trends
   */
  private projectScore(
    currentScore: number,
    boosts: ActiveBoost[],
    penalties: ActivePenalty[]
  ): number {
    let projected = currentScore;

    // Boosts will expire
    for (const boost of boosts) {
      if (boost.remainingDays <= 3) {
        projected = Math.round(projected / boost.multiplier);
      }
    }

    // Penalties may be lifting if behavior changes
    // (conservative: assume penalties persist)

    return clamp(projected, 0, 1000);
  }

  /**
   * Build detailed component breakdown
   */
  private buildComponentBreakdown(components: DesirabilityComponents): ComponentBreakdown {
    const w = this.config.weights;

    return {
      profileQuality: {
        score: components.profileQuality,
        weight: w.profileQuality,
        details: `Profile completeness and presentation quality: ${components.profileQuality}/100`,
      },
      photoAttractiveness: {
        score: components.photoScore,
        weight: w.photoAttractiveness,
        details: `Photo quality, diversity, and ordering effectiveness: ${components.photoScore}/100`,
      },
      behavioralHealth: {
        score: components.behaviorScore,
        weight: w.behavioralHealth,
        details: `Swiping patterns, usage consistency, and activity quality: ${components.behaviorScore}/100`,
      },
      engagementSuccess: {
        score: components.engagementScore,
        weight: w.engagementSuccess,
        details: `Match rate, conversation success, and retention: ${components.engagementScore}/100`,
      },
      trustCredibility: {
        score: components.trustScore,
        weight: w.trustCredibility,
        details: `Verification, device consistency, and account stability: ${components.trustScore}/100`,
      },
      popularitySignals: {
        score: components.popularityScore,
        weight: w.popularitySignals,
        details: `Incoming interest, like rate, and exposure effectiveness: ${components.popularityScore}/100`,
      },
    };
  }

  /**
   * Generate scoring recommendations
   */
  private generateRecommendations(
    components: DesirabilityComponents,
    boosts: ActiveBoost[],
    penalties: ActivePenalty[],
    tier: ScoreTier
  ): string[] {
    const recs: string[] = [];

    // Address penalties first
    for (const penalty of penalties) {
      recs.push(`[CRITICAL] ${penalty.description}. Action: ${penalty.remediation}`);
    }

    // Identify weakest component
    const componentEntries = [
      { name: 'Profile Quality', score: components.profileQuality },
      { name: 'Photo Score', score: components.photoScore },
      { name: 'Behavioral Health', score: components.behaviorScore },
      { name: 'Engagement Success', score: components.engagementScore },
      { name: 'Trust Score', score: components.trustScore },
      { name: 'Popularity', score: components.popularityScore },
    ].sort((a, b) => a.score - b.score);

    const weakest = componentEntries[0];
    recs.push(`Focus on improving ${weakest.name} (${weakest.score}/100) - your weakest area.`);

    // Tier-specific advice
    if (tier === ScoreTier.PENALIZED || tier === ScoreTier.LOW) {
      recs.push('Score is in penalty/low range. Priority: address all penalties and improve behavioral health.');
    } else if (tier === ScoreTier.AVERAGE || tier === ScoreTier.BELOW_AVERAGE) {
      recs.push('Score is in average range. Focus on photo quality and engagement metrics to move up.');
    } else if (tier === ScoreTier.ABOVE_AVERAGE) {
      recs.push('Score is above average. Fine-tune selectiveness and messaging quality for next tier.');
    }

    // Boost awareness
    for (const boost of boosts) {
      recs.push(`Active boost: ${boost.description} (${boost.remainingDays} days remaining). Maximize activity now.`);
    }

    return recs;
  }

  /**
   * Get current score history
   */
  getScoreHistory(): ScoreSnapshot[] {
    return [...this.scoreHistory];
  }

  /**
   * Reset scorer state
   */
  reset(): void {
    this.scoreHistory = [];
  }
}
