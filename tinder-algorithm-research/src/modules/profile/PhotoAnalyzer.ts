/**
 * Photo Optimization Analyzer
 *
 * Analyzes photo portfolio composition and quality to identify
 * image patterns correlated with increased desirability scoring.
 *
 * Research Goals:
 * - Identify optimal photo count and ordering
 * - Evaluate diversity and quality signals
 * - Determine refresh frequency impact
 * - Analyze composition and framing effectiveness
 */

import {
  PhotoProfile,
  PhotoEntry,
  PhotoCategory,
  PhotoQualityMetrics,
  OptimizationRecommendation,
} from '../../models/types';
import { OPTIMAL_RANGES } from '../../config/defaults';
import { clamp, mean, proximityScore } from '../../utils/math';
import { averageScores } from '../../utils/scoring';

export interface PhotoAnalysis {
  overallScore: number;           // 0-100
  countScore: number;             // 0-100
  qualityScore: number;           // 0-100
  diversityScore: number;         // 0-100
  orderingScore: number;          // 0-100
  freshnessScore: number;         // 0-100
  recommendations: OptimizationRecommendation[];
  breakdown: PhotoBreakdown;
}

export interface PhotoBreakdown {
  photoCount: { score: number; analysis: string };
  firstPhoto: { score: number; analysis: string };
  categoryDistribution: { score: number; analysis: string };
  qualityConsistency: { score: number; analysis: string };
  soloGroupBalance: { score: number; analysis: string };
  activityDiversity: { score: number; analysis: string };
  technicalQuality: { score: number; analysis: string };
  refreshFrequency: { score: number; analysis: string };
}

export class PhotoAnalyzer {
  /**
   * Perform comprehensive photo portfolio analysis
   */
  analyze(photoProfile: PhotoProfile): PhotoAnalysis {
    const photos = photoProfile.photos;
    const breakdown = this.buildBreakdown(photoProfile);

    const countScore = this.scorePhotoCount(photos.length);
    const qualityScore = this.scoreOverallQuality(photos);
    const diversityScore = this.scoreDiversity(photos);
    const orderingScore = this.scoreOrdering(photos);
    const freshnessScore = this.scoreFreshness(photoProfile);

    const overallScore = Math.round(
      countScore * 0.15 +
      qualityScore * 0.30 +
      diversityScore * 0.20 +
      orderingScore * 0.20 +
      freshnessScore * 0.15
    );

    const recommendations = this.generateRecommendations(photoProfile, breakdown);

    return {
      overallScore: clamp(overallScore, 0, 100),
      countScore,
      qualityScore,
      diversityScore,
      orderingScore,
      freshnessScore,
      recommendations,
      breakdown,
    };
  }

  /**
   * Score photo count against optimal range
   */
  private scorePhotoCount(count: number): number {
    return Math.round(proximityScore(count, OPTIMAL_RANGES.photos.count));
  }

  /**
   * Score overall quality across all photos
   */
  private scoreOverallQuality(photos: PhotoEntry[]): number {
    if (photos.length === 0) return 0;

    const qualityScores = photos.map(p => p.quality.overallScore);
    const avgQuality = mean(qualityScores);

    // Penalize if any photo is significantly below average
    const weakestPhoto = Math.min(...qualityScores);
    const weakPenalty = weakestPhoto < 40 ? (40 - weakestPhoto) * 0.5 : 0;

    return clamp(Math.round(avgQuality - weakPenalty), 0, 100);
  }

  /**
   * Score category diversity
   */
  private scoreDiversity(photos: PhotoEntry[]): number {
    if (photos.length === 0) return 0;

    const categories = new Set(photos.map(p => p.category));
    const uniqueCategories = categories.size;

    // Ideal: at least 4 different categories
    const categoryScore = Math.min(uniqueCategories / 4, 1) * 100;

    // Check for important categories
    const hasHeadshot = photos.some(p => p.category === PhotoCategory.HEADSHOT);
    const hasFullBody = photos.some(p => p.category === PhotoCategory.FULL_BODY);
    const hasActivity = photos.some(p => p.category === PhotoCategory.ACTIVITY);
    const hasTravel = photos.some(p => p.category === PhotoCategory.TRAVEL);
    const hasSocial = photos.some(p => p.category === PhotoCategory.SOCIAL);

    let essentialScore = 0;
    if (hasHeadshot) essentialScore += 30;
    if (hasFullBody) essentialScore += 25;
    if (hasActivity) essentialScore += 20;
    if (hasTravel || hasSocial) essentialScore += 15;

    return clamp(Math.round(categoryScore * 0.4 + essentialScore * 0.6), 0, 100);
  }

  /**
   * Score photo ordering effectiveness
   *
   * Research suggests the first photo is critical (viewed 10x more than others).
   * Optimal order: strong headshot first, then full body, then activity/social.
   */
  private scoreOrdering(photos: PhotoEntry[]): number {
    if (photos.length === 0) return 0;

    let score = 0;

    // First photo should be best headshot
    const firstPhoto = photos.find(p => p.position === 0);
    if (firstPhoto) {
      if (firstPhoto.category === PhotoCategory.HEADSHOT) score += 40;
      else if (firstPhoto.category === PhotoCategory.FULL_BODY) score += 25;
      else score += 10;

      // First photo quality weight
      score += (firstPhoto.quality.overallScore / 100) * 30;

      // Facial visibility in first photo
      score += (firstPhoto.quality.facialVisibility / 100) * 15;
    }

    // Second photo should show full body or activity
    const secondPhoto = photos.find(p => p.position === 1);
    if (secondPhoto) {
      if (secondPhoto.category === PhotoCategory.FULL_BODY) score += 10;
      else if (secondPhoto.category === PhotoCategory.ACTIVITY) score += 8;
      else score += 3;
    }

    // Quality should not decrease dramatically through positions
    const qualityByPosition = photos
      .sort((a, b) => a.position - b.position)
      .map(p => p.quality.overallScore);

    let qualityDropPenalty = 0;
    for (let i = 1; i < qualityByPosition.length; i++) {
      const drop = qualityByPosition[i - 1] - qualityByPosition[i];
      if (drop > 20) qualityDropPenalty += 2;
    }

    score -= qualityDropPenalty;

    return clamp(Math.round(score), 0, 100);
  }

  /**
   * Score photo freshness/recency
   */
  private scoreFreshness(profile: PhotoProfile): number {
    const daysSinceUpdate = profile.lastUpdated
      ? (Date.now() - profile.lastUpdated.getTime()) / (1000 * 60 * 60 * 24)
      : 999;

    const refreshRange = OPTIMAL_RANGES.photos.refreshIntervalDays;

    if (daysSinceUpdate <= refreshRange.optimal) {
      return 90;
    }
    if (daysSinceUpdate <= refreshRange.max) {
      return 70;
    }
    if (daysSinceUpdate <= 90) {
      return 50;
    }
    if (daysSinceUpdate <= 180) {
      return 30;
    }
    return 10;
  }

  /**
   * Analyze first photo quality in detail
   */
  private analyzeFirstPhoto(photos: PhotoEntry[]): { score: number; analysis: string } {
    const first = photos.find(p => p.position === 0);
    if (!first) {
      return { score: 0, analysis: 'No first photo detected.' };
    }

    const q = first.quality;
    const isGoodCategory = first.category === PhotoCategory.HEADSHOT || first.category === PhotoCategory.FULL_BODY;
    const isHighQuality = q.overallScore >= 70;
    const hasFaceVisible = q.facialVisibility >= 60;

    if (isGoodCategory && isHighQuality && hasFaceVisible) {
      return {
        score: 95,
        analysis: 'Excellent first photo. Clear face, high quality, appropriate category.',
      };
    }
    if (isHighQuality && hasFaceVisible) {
      return {
        score: 75,
        analysis: 'Good first photo quality but consider using a headshot category.',
      };
    }
    if (hasFaceVisible) {
      return {
        score: 55,
        analysis: 'Face is visible but photo quality could be improved.',
      };
    }
    return {
      score: 30,
      analysis: 'First photo lacks clear facial visibility. This is the most critical photo to optimize.',
    };
  }

  /**
   * Analyze category distribution
   */
  private analyzeCategoryDistribution(photos: PhotoEntry[]): { score: number; analysis: string } {
    const categories = photos.map(p => p.category);
    const uniqueCount = new Set(categories).size;
    const totalCount = categories.length;

    const idealCategories = [
      PhotoCategory.HEADSHOT,
      PhotoCategory.FULL_BODY,
      PhotoCategory.ACTIVITY,
      PhotoCategory.TRAVEL,
    ];

    const hasCritical = idealCategories.filter(c => categories.includes(c));

    if (hasCritical.length >= 3 && uniqueCount >= 4) {
      return {
        score: 90,
        analysis: `Excellent diversity: ${uniqueCount} categories across ${totalCount} photos. Key categories covered.`,
      };
    }
    if (hasCritical.length >= 2) {
      return {
        score: 70,
        analysis: `Good diversity: ${uniqueCount} categories. Consider adding ${idealCategories.filter(c => !categories.includes(c)).join(', ')} photos.`,
      };
    }
    return {
      score: 40,
      analysis: `Limited diversity: only ${uniqueCount} categories. Portfolio needs more variety in photo types.`,
    };
  }

  /**
   * Analyze quality consistency
   */
  private analyzeQualityConsistency(photos: PhotoEntry[]): { score: number; analysis: string } {
    if (photos.length < 2) {
      return { score: 50, analysis: 'Need at least 2 photos to assess consistency.' };
    }

    const scores = photos.map(p => p.quality.overallScore);
    const avg = mean(scores);
    const worst = Math.min(...scores);
    const spread = Math.max(...scores) - worst;

    if (spread < 15 && avg >= 70) {
      return {
        score: 95,
        analysis: 'Excellent consistency. All photos are high quality with minimal variance.',
      };
    }
    if (spread < 25 && avg >= 60) {
      return {
        score: 75,
        analysis: 'Good consistency. Minor quality variation across photos.',
      };
    }
    if (worst < 40) {
      return {
        score: 35,
        analysis: `Weak photo detected (score: ${worst}). Low quality photos drag down the entire portfolio.`,
      };
    }
    return {
      score: 55,
      analysis: `Moderate consistency. Quality spread of ${spread} points. Consider replacing weakest photos.`,
    };
  }

  /**
   * Analyze solo vs group photo balance
   */
  private analyzeSoloGroupBalance(photos: PhotoEntry[]): { score: number; analysis: string } {
    const soloPhotos = photos.filter(p =>
      p.category === PhotoCategory.HEADSHOT ||
      p.category === PhotoCategory.FULL_BODY ||
      p.category === PhotoCategory.PROFESSIONAL
    ).length;
    const groupPhotos = photos.filter(p => p.category === PhotoCategory.SOCIAL).length;
    const total = photos.length;

    if (total === 0) return { score: 0, analysis: 'No photos.' };

    const soloRatio = soloPhotos / total;
    const optimalRange = OPTIMAL_RANGES.photos.soloRatio;
    const score = proximityScore(soloRatio, optimalRange);

    if (soloRatio >= optimalRange.min && soloRatio <= optimalRange.max) {
      return {
        score: Math.round(score),
        analysis: `Good balance: ${soloPhotos} solo, ${groupPhotos} group out of ${total}. Ratio ${(soloRatio * 100).toFixed(0)}% solo.`,
      };
    }
    if (soloRatio > optimalRange.max) {
      return {
        score: Math.round(score),
        analysis: `Too many solo photos (${(soloRatio * 100).toFixed(0)}%). Add 1-2 social/group photos for social proof.`,
      };
    }
    return {
      score: Math.round(score),
      analysis: `Too many group photos. Increase solo photos to at least ${Math.round(optimalRange.min * 100)}% of portfolio.`,
    };
  }

  /**
   * Analyze activity and hobby diversity in photos
   */
  private analyzeActivityDiversity(photos: PhotoEntry[]): { score: number; analysis: string } {
    const activityPhotos = photos.filter(p =>
      p.category === PhotoCategory.ACTIVITY ||
      p.category === PhotoCategory.OUTDOOR ||
      p.category === PhotoCategory.HOBBY ||
      p.category === PhotoCategory.TRAVEL
    );

    const count = activityPhotos.length;
    const optRange = OPTIMAL_RANGES.photos.activityPhotos;

    if (count >= optRange.min && count <= optRange.max) {
      return {
        score: 85,
        analysis: `${count} activity/interest photos. Good for showcasing personality and lifestyle.`,
      };
    }
    if (count === 0) {
      return {
        score: 20,
        analysis: 'No activity photos. Adding 1-2 photos showing hobbies or interests strongly recommended.',
      };
    }
    if (count > optRange.max) {
      return {
        score: 60,
        analysis: `${count} activity photos is excessive. Prioritize your best 2-3 and replace others with different categories.`,
      };
    }
    return {
      score: 50,
      analysis: `${count} activity photo(s). Consider adding more for lifestyle signaling.`,
    };
  }

  /**
   * Analyze technical quality metrics
   */
  private analyzeTechnicalQuality(photos: PhotoEntry[]): { score: number; analysis: string } {
    if (photos.length === 0) return { score: 0, analysis: 'No photos to analyze.' };

    const avgLighting = mean(photos.map(p => p.quality.lighting));
    const avgClarity = mean(photos.map(p => p.quality.clarity));
    const avgResolution = mean(photos.map(p => p.quality.resolution));
    const avgComposition = mean(photos.map(p => p.quality.compositionScore));

    const techScore = averageScores(avgLighting, avgClarity, avgResolution, avgComposition);

    const issues: string[] = [];
    if (avgLighting < 50) issues.push('poor lighting');
    if (avgClarity < 50) issues.push('low clarity/sharpness');
    if (avgResolution < 50) issues.push('low resolution');
    if (avgComposition < 50) issues.push('weak composition');

    if (issues.length === 0) {
      return {
        score: Math.round(techScore),
        analysis: 'Technical quality is strong across all metrics.',
      };
    }
    return {
      score: Math.round(techScore),
      analysis: `Technical issues detected: ${issues.join(', ')}. Address these for improved photo scoring.`,
    };
  }

  /**
   * Analyze refresh frequency
   */
  private analyzeRefreshFrequency(profile: PhotoProfile): { score: number; analysis: string } {
    const daysSinceUpdate = profile.lastUpdated
      ? Math.round((Date.now() - profile.lastUpdated.getTime()) / (1000 * 60 * 60 * 24))
      : -1;

    if (daysSinceUpdate < 0) {
      return { score: 30, analysis: 'Unable to determine last photo update date.' };
    }

    const range = OPTIMAL_RANGES.photos.refreshIntervalDays;

    if (daysSinceUpdate <= range.optimal) {
      return {
        score: 90,
        analysis: `Photos updated ${daysSinceUpdate} days ago. Within optimal refresh window.`,
      };
    }
    if (daysSinceUpdate <= range.max * 2) {
      return {
        score: 60,
        analysis: `Photos updated ${daysSinceUpdate} days ago. Consider refreshing soon for algorithmic re-evaluation.`,
      };
    }
    return {
      score: 25,
      analysis: `Photos not updated in ${daysSinceUpdate} days. Stale photos may result in reduced exposure. Update recommended.`,
    };
  }

  /**
   * Build complete breakdown
   */
  private buildBreakdown(profile: PhotoProfile): PhotoBreakdown {
    return {
      photoCount: {
        score: this.scorePhotoCount(profile.photos.length),
        analysis: `${profile.photos.length} photos. Optimal range: ${OPTIMAL_RANGES.photos.count.min}-${OPTIMAL_RANGES.photos.count.max}.`,
      },
      firstPhoto: this.analyzeFirstPhoto(profile.photos),
      categoryDistribution: this.analyzeCategoryDistribution(profile.photos),
      qualityConsistency: this.analyzeQualityConsistency(profile.photos),
      soloGroupBalance: this.analyzeSoloGroupBalance(profile.photos),
      activityDiversity: this.analyzeActivityDiversity(profile.photos),
      technicalQuality: this.analyzeTechnicalQuality(profile.photos),
      refreshFrequency: this.analyzeRefreshFrequency(profile),
    };
  }

  /**
   * Generate photo optimization recommendations
   */
  private generateRecommendations(
    profile: PhotoProfile,
    breakdown: PhotoBreakdown
  ): OptimizationRecommendation[] {
    const recs: OptimizationRecommendation[] = [];

    if (profile.photos.length < OPTIMAL_RANGES.photos.count.min) {
      recs.push({
        id: 'photo-count',
        category: 'profile',
        priority: 'critical',
        title: 'Add More Photos',
        description: `Currently have ${profile.photos.length} photos. Minimum ${OPTIMAL_RANGES.photos.count.min} recommended, optimal is ${OPTIMAL_RANGES.photos.count.optimal}.`,
        expectedImpact: 80,
        effort: 30,
        rationale: 'More photos increase profile view time and demonstrate personality breadth.',
        actionItems: [
          'Add a clear headshot with good lighting',
          'Include a full-body photo',
          'Add 1-2 activity/hobby photos',
          'Include a social photo for social proof',
        ],
        relatedMetrics: ['photoScore', 'profileQuality', 'matchRate'],
        riskLevel: 'none',
      });
    }

    if (breakdown.firstPhoto.score < 60) {
      recs.push({
        id: 'photo-first',
        category: 'profile',
        priority: 'critical',
        title: 'Optimize Primary Photo',
        description: 'First photo is the most critical element. It determines whether your profile gets further attention.',
        expectedImpact: 90,
        effort: 20,
        rationale: 'The first photo receives 10x more views than subsequent photos and drives the initial like/pass decision.',
        actionItems: [
          'Use a clear headshot with natural lighting',
          'Ensure face is clearly visible and centered',
          'Choose a photo with a genuine smile or confident expression',
          'Use a non-distracting background',
        ],
        relatedMetrics: ['photoScore', 'matchRate', 'exposureRate'],
        riskLevel: 'none',
      });
    }

    if (breakdown.qualityConsistency.score < 50) {
      recs.push({
        id: 'photo-quality',
        category: 'profile',
        priority: 'high',
        title: 'Remove Low Quality Photos',
        description: 'Weak photos drag down the entire portfolio perception.',
        expectedImpact: 65,
        effort: 15,
        rationale: 'Users judge profiles by the weakest photo. Removing bad photos is better than keeping them for count.',
        actionItems: [
          'Remove any blurry or poorly lit photos',
          'Replace low-quality photos with higher quality alternatives',
          'Ensure consistent quality across all photos',
        ],
        relatedMetrics: ['photoScore', 'matchRate'],
        riskLevel: 'none',
      });
    }

    if (breakdown.categoryDistribution.score < 60) {
      recs.push({
        id: 'photo-diversity',
        category: 'profile',
        priority: 'high',
        title: 'Diversify Photo Categories',
        description: 'Portfolio lacks variety. Different photo types showcase different aspects of personality.',
        expectedImpact: 55,
        effort: 25,
        rationale: 'Diverse photo portfolios increase profile dwell time and demonstrate a well-rounded personality.',
        actionItems: [
          'Include at least one photo from each: headshot, full body, activity, travel/social',
          'Vary environments and settings',
          'Show different outfits and contexts',
        ],
        relatedMetrics: ['photoScore', 'profileQuality'],
        riskLevel: 'none',
      });
    }

    if (breakdown.refreshFrequency.score < 50) {
      recs.push({
        id: 'photo-refresh',
        category: 'profile',
        priority: 'medium',
        title: 'Refresh Photo Portfolio',
        description: 'Photos haven\'t been updated recently. Fresh photos may trigger algorithmic re-evaluation.',
        expectedImpact: 45,
        effort: 25,
        rationale: 'Photo updates are hypothesized to trigger profile re-scoring and temporary visibility boosts.',
        actionItems: [
          'Replace oldest photo with a new high-quality image',
          'Consider reordering photos based on performance',
          `Aim to refresh at least one photo every ${OPTIMAL_RANGES.photos.refreshIntervalDays.optimal} days`,
        ],
        relatedMetrics: ['photoScore', 'exposureRate'],
        riskLevel: 'low',
      });
    }

    return recs.sort((a, b) => b.expectedImpact - a.expectedImpact);
  }
}
