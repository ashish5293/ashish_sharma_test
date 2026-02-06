/**
 * Demographic & Identity Optimization Analyzer
 *
 * Analyzes demographic attributes and identity signals to determine
 * their impact on algorithmic exposure, filtering, and ranking stability.
 *
 * Research Goals:
 * - Determine which demographic attributes influence exposure or filtering
 * - Identify trust signals that increase ranking stability
 * - Optimize presentation of identity information
 */

import {
  DemographicProfile,
  VerificationStatus,
  LifestyleProfile,
  OptimizationRecommendation,
} from '../../models/types';
import { clamp } from '../../utils/math';
import { normalizeScore, averageScores } from '../../utils/scoring';

export interface DemographicAnalysis {
  overallScore: number;           // 0-100
  completenessScore: number;      // 0-100
  trustSignalScore: number;       // 0-100
  filterabilityScore: number;     // 0-100 (higher = more likely to pass filters)
  recommendations: OptimizationRecommendation[];
  breakdown: DemographicBreakdown;
}

export interface DemographicBreakdown {
  agePositioning: { score: number; analysis: string };
  heightStrategy: { score: number; analysis: string };
  educationPresentation: { score: number; analysis: string };
  professionPresentation: { score: number; analysis: string };
  verificationImpact: { score: number; analysis: string };
  socialLinks: { score: number; analysis: string };
  lifestyleTags: { score: number; analysis: string };
}

export class DemographicAnalyzer {
  /**
   * Perform comprehensive demographic analysis
   */
  analyze(
    demographics: DemographicProfile,
    verification: VerificationStatus,
    lifestyle: LifestyleProfile
  ): DemographicAnalysis {
    const breakdown = this.buildBreakdown(demographics, verification, lifestyle);
    const completenessScore = this.calculateCompleteness(demographics, verification, lifestyle);
    const trustSignalScore = this.calculateTrustSignals(verification, demographics);
    const filterabilityScore = this.calculateFilterability(demographics);

    const overallScore = averageScores(
      completenessScore * 0.3 +
      trustSignalScore * 0.3 +
      filterabilityScore * 0.2 +
      this.breakdownAverage(breakdown) * 0.2
    );

    const recommendations = this.generateRecommendations(
      demographics, verification, lifestyle, breakdown
    );

    return {
      overallScore: clamp(Math.round(overallScore), 0, 100),
      completenessScore,
      trustSignalScore,
      filterabilityScore,
      recommendations,
      breakdown,
    };
  }

  /**
   * Analyze age positioning strategy
   *
   * Research indicates age influences who sees your profile due to
   * age preference filters. Optimal positioning varies by market.
   */
  private analyzeAgePositioning(age: number): { score: number; analysis: string } {
    // Ages 25-32 are typically in the highest demand brackets for male profiles
    // as they fall in the widest range of female age preference filters
    if (age >= 25 && age <= 32) {
      return {
        score: 95,
        analysis: 'Age is in the peak demand bracket (25-32). Maximum filter pass-through rate.',
      };
    }
    if (age >= 22 && age < 25) {
      return {
        score: 80,
        analysis: 'Age is in strong bracket (22-24). Good filter overlap, slightly limited by older users\' preferences.',
      };
    }
    if (age > 32 && age <= 38) {
      return {
        score: 75,
        analysis: 'Age is in mature bracket (33-38). Moderate filter overlap, strong with 28-35 age group.',
      };
    }
    if (age >= 18 && age < 22) {
      return {
        score: 65,
        analysis: 'Age is in young bracket (18-21). Limited by many users\' minimum age filters.',
      };
    }
    if (age > 38 && age <= 45) {
      return {
        score: 55,
        analysis: 'Age is in senior bracket (39-45). Narrower filter overlap but less competition.',
      };
    }
    return {
      score: 40,
      analysis: 'Age is outside typical high-demand brackets. Focus on niche appeal and quality signals.',
    };
  }

  /**
   * Analyze height display strategy
   *
   * Research suggests height is a common filter criterion.
   * Strategy depends on actual height vs population averages.
   */
  private analyzeHeightStrategy(demographics: DemographicProfile): { score: number; analysis: string } {
    if (!demographics.heightDisplayed || !demographics.heightCm) {
      return {
        score: 50,
        analysis: 'Height not displayed. May avoid filter rejection but misses potential positive signal.',
      };
    }

    const heightCm = demographics.heightCm;

    // Average male height ~178cm (5\'10\")
    if (heightCm >= 183) { // 6\'0\" and above
      return {
        score: 95,
        analysis: `Height ${heightCm}cm (${this.cmToFeetInches(heightCm)}) is above average. Displaying is strongly recommended as a competitive advantage.`,
      };
    }
    if (heightCm >= 178) { // 5\'10\" to 5\'11\"
      return {
        score: 80,
        analysis: `Height ${heightCm}cm (${this.cmToFeetInches(heightCm)}) is average-above. Displaying is recommended - passes most filters.`,
      };
    }
    if (heightCm >= 173) { // 5\'8\" to 5\'9\"
      return {
        score: 60,
        analysis: `Height ${heightCm}cm (${this.cmToFeetInches(heightCm)}) is average. Consider displaying - some filter risk but shows transparency.`,
      };
    }
    return {
      score: 40,
      analysis: `Height ${heightCm}cm (${this.cmToFeetInches(heightCm)}) is below average. Omitting may increase exposure by avoiding height filters.`,
    };
  }

  /**
   * Analyze education presentation
   */
  private analyzeEducation(demographics: DemographicProfile): { score: number; analysis: string } {
    if (!demographics.educationDisplayed || !demographics.education) {
      return {
        score: 40,
        analysis: 'Education not displayed. Adding education can signal ambition and stability.',
      };
    }

    const edu = demographics.education.toLowerCase();
    if (edu.includes('phd') || edu.includes('doctorate') || edu.includes('md') || edu.includes('jd')) {
      return {
        score: 95,
        analysis: 'Advanced degree displayed. Strong positive signal for perceived intelligence and ambition.',
      };
    }
    if (edu.includes('master') || edu.includes('mba') || edu.includes('graduate')) {
      return {
        score: 85,
        analysis: 'Graduate education displayed. Positive signal indicating achievement.',
      };
    }
    if (edu.includes('bachelor') || edu.includes('university') || edu.includes('college')) {
      return {
        score: 70,
        analysis: 'Undergraduate education displayed. Standard positive signal.',
      };
    }
    return {
      score: 55,
      analysis: 'Education listed but institution strength unclear. Consider specifying more detail.',
    };
  }

  /**
   * Analyze profession presentation
   */
  private analyzeProfession(demographics: DemographicProfile): { score: number; analysis: string } {
    if (!demographics.professionDisplayed || !demographics.profession) {
      return {
        score: 35,
        analysis: 'Profession not displayed. Adding a profession significantly improves perceived value.',
      };
    }

    const profession = demographics.profession.toLowerCase();

    // High-status professions
    const highStatus = ['doctor', 'surgeon', 'physician', 'lawyer', 'attorney', 'engineer', 'founder',
      'ceo', 'entrepreneur', 'architect', 'pilot', 'professor', 'scientist', 'director'];
    if (highStatus.some(p => profession.includes(p))) {
      return {
        score: 95,
        analysis: 'High-status profession displayed. Strong positive signal for perceived value and stability.',
      };
    }

    // Good professions
    const goodProfessions = ['developer', 'designer', 'analyst', 'manager', 'consultant', 'teacher',
      'nurse', 'accountant', 'marketing', 'finance', 'product'];
    if (goodProfessions.some(p => profession.includes(p))) {
      return {
        score: 75,
        analysis: 'Professional career displayed. Positive signal indicating stability and ambition.',
      };
    }

    // Creative/interesting professions
    const creative = ['musician', 'artist', 'photographer', 'writer', 'filmmaker', 'chef', 'athlete'];
    if (creative.some(p => profession.includes(p))) {
      return {
        score: 70,
        analysis: 'Creative profession displayed. Adds interest and conversation potential.',
      };
    }

    return {
      score: 60,
      analysis: 'Profession displayed. Consider optimizing title for maximum perceived value.',
    };
  }

  /**
   * Analyze verification impact
   */
  private analyzeVerification(verification: VerificationStatus): { score: number; analysis: string } {
    let score = 30; // baseline for unverified
    const factors: string[] = [];

    if (verification.isVerified) {
      score += 40;
      factors.push('Profile verified - trust signal active');
    } else {
      factors.push('Profile NOT verified - strongly recommend completing verification');
    }

    if (verification.linkedAccounts.includes('instagram')) {
      score += 15;
      factors.push('Instagram linked - social proof signal');
    }

    if (verification.linkedAccounts.includes('spotify')) {
      score += 10;
      factors.push('Spotify linked - personality signal');
    }

    if (verification.linkedAccounts.length > 2) {
      score += 5;
      factors.push('Multiple social links - high trust signal');
    }

    return {
      score: clamp(score, 0, 100),
      analysis: factors.join('. ') + '.',
    };
  }

  /**
   * Analyze social account links
   */
  private analyzeSocialLinks(verification: VerificationStatus): { score: number; analysis: string } {
    const linkCount = verification.linkedAccounts.length;

    if (linkCount === 0) {
      return {
        score: 30,
        analysis: 'No social accounts linked. Linking Instagram and Spotify recommended for trust and personality signals.',
      };
    }
    if (linkCount === 1) {
      return {
        score: 60,
        analysis: `1 social account linked (${verification.linkedAccounts[0]}). Consider linking additional accounts.`,
      };
    }
    if (linkCount >= 2) {
      return {
        score: 85,
        analysis: `${linkCount} social accounts linked (${verification.linkedAccounts.join(', ')}). Strong social proof established.`,
      };
    }
    return { score: 50, analysis: 'Social links present but could be optimized.' };
  }

  /**
   * Analyze lifestyle tags usage
   */
  private analyzeLifestyleTags(lifestyle: LifestyleProfile): { score: number; analysis: string } {
    const tagCount = lifestyle.interests.length + lifestyle.tags.length;

    if (tagCount === 0) {
      return {
        score: 20,
        analysis: 'No lifestyle tags or interests set. Adding these improves algorithmic matching accuracy.',
      };
    }
    if (tagCount < 3) {
      return {
        score: 50,
        analysis: `${tagCount} tags set. Adding more interests improves recommendation accuracy.`,
      };
    }
    if (tagCount >= 3 && tagCount <= 8) {
      return {
        score: 85,
        analysis: `${tagCount} tags set. Good coverage for algorithmic matching.`,
      };
    }
    return {
      score: 70,
      analysis: `${tagCount} tags set. Consider curating for quality over quantity.`,
    };
  }

  /**
   * Calculate profile completeness score
   */
  private calculateCompleteness(
    demographics: DemographicProfile,
    verification: VerificationStatus,
    lifestyle: LifestyleProfile
  ): number {
    let points = 0;
    let total = 0;

    // Required fields
    total += 10; if (demographics.age) points += 10;
    total += 10; if (demographics.city) points += 10;

    // Optional but impactful fields
    total += 10; if (demographics.heightDisplayed && demographics.heightCm) points += 10;
    total += 15; if (demographics.professionDisplayed && demographics.profession) points += 15;
    total += 10; if (demographics.educationDisplayed && demographics.education) points += 10;

    // Verification
    total += 20; if (verification.isVerified) points += 20;
    total += 10; if (verification.linkedAccounts.length > 0) points += 10;

    // Lifestyle
    total += 10; if (lifestyle.interests.length >= 3) points += 10;
    total += 5; if (lifestyle.anthems) points += 5;

    return Math.round((points / total) * 100);
  }

  /**
   * Calculate trust signal score
   */
  private calculateTrustSignals(
    verification: VerificationStatus,
    demographics: DemographicProfile
  ): number {
    let score = 0;

    if (verification.isVerified) score += 40;
    score += Math.min(verification.linkedAccounts.length * 15, 30);
    score += normalizeScore(verification.trustLevel, 0, 100);

    // Completeness adds to trust
    if (demographics.profession) score += 5;
    if (demographics.education) score += 5;

    return clamp(Math.round(score / 1.8), 0, 100);
  }

  /**
   * Calculate filterability score - likelihood of passing common filters
   */
  private calculateFilterability(demographics: DemographicProfile): number {
    let score = 50; // base

    // Age in common filter ranges
    if (demographics.age >= 22 && demographics.age <= 35) score += 20;
    else if (demographics.age >= 18 && demographics.age <= 45) score += 10;

    // Height if displayed and above average
    if (demographics.heightDisplayed && demographics.heightCm) {
      if (demographics.heightCm >= 183) score += 20;
      else if (demographics.heightCm >= 178) score += 15;
      else if (demographics.heightCm >= 173) score += 5;
      else score -= 5;
    }

    // Education and profession add filter value
    if (demographics.education) score += 5;
    if (demographics.profession) score += 5;

    return clamp(score, 0, 100);
  }

  /**
   * Build complete analysis breakdown
   */
  private buildBreakdown(
    demographics: DemographicProfile,
    verification: VerificationStatus,
    lifestyle: LifestyleProfile
  ): DemographicBreakdown {
    return {
      agePositioning: this.analyzeAgePositioning(demographics.age),
      heightStrategy: this.analyzeHeightStrategy(demographics),
      educationPresentation: this.analyzeEducation(demographics),
      professionPresentation: this.analyzeProfession(demographics),
      verificationImpact: this.analyzeVerification(verification),
      socialLinks: this.analyzeSocialLinks(verification),
      lifestyleTags: this.analyzeLifestyleTags(lifestyle),
    };
  }

  /**
   * Calculate average of breakdown scores
   */
  private breakdownAverage(breakdown: DemographicBreakdown): number {
    const scores = Object.values(breakdown).map(b => b.score);
    return scores.reduce((sum, s) => sum + s, 0) / scores.length;
  }

  /**
   * Generate actionable recommendations
   */
  private generateRecommendations(
    demographics: DemographicProfile,
    verification: VerificationStatus,
    lifestyle: LifestyleProfile,
    breakdown: DemographicBreakdown
  ): OptimizationRecommendation[] {
    const recommendations: OptimizationRecommendation[] = [];

    if (!verification.isVerified) {
      recommendations.push({
        id: 'demo-verify',
        category: 'profile',
        priority: 'critical',
        title: 'Complete Profile Verification',
        description: 'Verification is a critical trust signal that directly impacts ranking stability and exposure.',
        expectedImpact: 85,
        effort: 10,
        rationale: 'Verified profiles receive algorithmic trust bonuses and pass verification filters.',
        actionItems: ['Complete photo verification process', 'Ensure verification photo matches profile photos'],
        relatedMetrics: ['trustScore', 'exposureRate'],
        riskLevel: 'none',
      });
    }

    if (!demographics.professionDisplayed || !demographics.profession) {
      recommendations.push({
        id: 'demo-profession',
        category: 'profile',
        priority: 'high',
        title: 'Add Professional Information',
        description: 'Displaying a profession increases perceived value and passes status filters.',
        expectedImpact: 60,
        effort: 5,
        rationale: 'Profession is one of the most-viewed profile elements and signals stability.',
        actionItems: ['Add job title', 'Use specific role title rather than company name alone'],
        relatedMetrics: ['profileQuality', 'matchRate'],
        riskLevel: 'none',
      });
    }

    if (verification.linkedAccounts.length === 0) {
      recommendations.push({
        id: 'demo-social',
        category: 'profile',
        priority: 'medium',
        title: 'Link Social Media Accounts',
        description: 'Linking Instagram and Spotify adds social proof and personality signals.',
        expectedImpact: 45,
        effort: 10,
        rationale: 'Social links provide additional trust signals and content for profile visitors.',
        actionItems: ['Link Instagram account', 'Link Spotify for music preferences', 'Ensure linked accounts reflect desired image'],
        relatedMetrics: ['trustScore', 'profileQuality'],
        riskLevel: 'low',
      });
    }

    if (lifestyle.interests.length < 3) {
      recommendations.push({
        id: 'demo-interests',
        category: 'profile',
        priority: 'medium',
        title: 'Add More Interests and Tags',
        description: 'Lifestyle tags improve algorithmic matching accuracy and conversation starters.',
        expectedImpact: 35,
        effort: 5,
        rationale: 'Tags help the algorithm find compatible matches and improve recommendation quality.',
        actionItems: ['Add at least 5 diverse interests', 'Include both mainstream and niche interests'],
        relatedMetrics: ['matchQuality', 'conversationRate'],
        riskLevel: 'none',
      });
    }

    if (breakdown.heightStrategy.score < 50 && demographics.heightDisplayed) {
      recommendations.push({
        id: 'demo-height',
        category: 'profile',
        priority: 'medium',
        title: 'Reconsider Height Display Strategy',
        description: 'Current height display may be filtering out potential matches.',
        expectedImpact: 30,
        effort: 5,
        rationale: 'Height filters are common. Removing height display may increase exposure to matches who would otherwise filter out.',
        actionItems: ['Consider removing height display to avoid filter rejection', 'Monitor match rate change after adjustment'],
        relatedMetrics: ['exposureRate', 'matchRate'],
        riskLevel: 'low',
      });
    }

    return recommendations.sort((a, b) => b.expectedImpact - a.expectedImpact);
  }

  /**
   * Convert cm to feet and inches string
   */
  private cmToFeetInches(cm: number): string {
    const totalInches = cm / 2.54;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return `${feet}'${inches}"`;
  }
}
