/**
 * Marketplace Dynamics Analyzer
 *
 * Analyzes supply/demand dynamics, competition levels, seasonal
 * trends, and regional factors that influence individual profile
 * performance within the broader marketplace.
 *
 * Research Goals:
 * - Account for gender ratio imbalance effects
 * - Model local user density impact
 * - Analyze age bracket competition
 * - Identify seasonal engagement trends
 * - Map regional preference patterns
 */

import {
  MarketplaceDynamics,
  AgeBracketCompetition,
  SeasonalTrend,
  RegionalPreference,
  DemographicProfile,
  OptimizationRecommendation,
} from '../../models/types';
import { SEASONAL_DEFAULTS } from '../../config/defaults';
import { clamp, mean } from '../../utils/math';

export interface MarketplaceAnalysis {
  overallCompetitiveness: number;    // 0-100 (higher = harder to compete)
  supplyDemandBalance: number;       // 0-100 (50 = balanced)
  seasonalPosition: SeasonalPosition;
  competitionAnalysis: CompetitionAnalysis;
  recommendations: OptimizationRecommendation[];
  breakdown: MarketplaceBreakdown;
}

export interface SeasonalPosition {
  currentMonth: number;
  activityLevel: string;
  matchRateModifier: number;
  optimalStrategy: string;
}

export interface CompetitionAnalysis {
  ageBracketRank: string;
  estimatedPercentile: number;
  competitorDensity: string;
  differentiationFactors: string[];
}

export interface MarketplaceBreakdown {
  genderRatio: { score: number; analysis: string };
  localDensity: { score: number; analysis: string };
  ageCompetition: { score: number; analysis: string };
  seasonalTiming: { score: number; analysis: string };
  regionalFactors: { score: number; analysis: string };
}

export class MarketplaceAnalyzer {
  /**
   * Perform comprehensive marketplace analysis
   */
  analyze(
    dynamics: MarketplaceDynamics,
    userDemographics: DemographicProfile
  ): MarketplaceAnalysis {
    const breakdown = this.buildBreakdown(dynamics, userDemographics);
    const overallCompetitiveness = this.calculateCompetitiveness(dynamics, userDemographics);
    const supplyDemandBalance = this.calculateSupplyDemand(dynamics);
    const seasonalPosition = this.analyzeSeasonalPosition(dynamics.seasonalTrends);
    const competitionAnalysis = this.analyzeCompetition(dynamics, userDemographics);
    const recommendations = this.generateRecommendations(dynamics, userDemographics, breakdown);

    return {
      overallCompetitiveness,
      supplyDemandBalance,
      seasonalPosition,
      competitionAnalysis,
      recommendations,
      breakdown,
    };
  }

  /**
   * Calculate overall competitiveness (0-100, higher = more competitive/harder)
   */
  private calculateCompetitiveness(
    dynamics: MarketplaceDynamics,
    demographics: DemographicProfile
  ): number {
    let competitiveness = 50; // baseline

    // Gender ratio impact (more males = more competitive for males)
    if (dynamics.genderRatio > 1.5) competitiveness += 20;
    else if (dynamics.genderRatio > 1.2) competitiveness += 10;
    else if (dynamics.genderRatio < 1.0) competitiveness -= 10;

    // User density impact (more users = more competition but also more opportunity)
    if (dynamics.localUserDensity > 100) competitiveness += 10;
    else if (dynamics.localUserDensity < 20) competitiveness -= 5;

    // Age bracket competition
    if (dynamics.ageBracketCompetition.competitionIndex > 70) competitiveness += 15;
    else if (dynamics.ageBracketCompetition.competitionIndex < 30) competitiveness -= 10;

    return clamp(competitiveness, 0, 100);
  }

  /**
   * Calculate supply/demand balance for male profiles
   */
  private calculateSupplyDemand(dynamics: MarketplaceDynamics): number {
    // Male:Female ratio. 1.0 = balanced. >1.0 = oversupply of males
    const ratio = dynamics.genderRatio;

    if (ratio <= 0.8) return 80;  // Favorable for males
    if (ratio <= 1.0) return 65;  // Slightly favorable
    if (ratio <= 1.3) return 45;  // Slightly unfavorable
    if (ratio <= 1.5) return 30;  // Unfavorable
    if (ratio <= 2.0) return 20;  // Very unfavorable
    return 10;                     // Extremely competitive
  }

  /**
   * Analyze current seasonal position
   */
  private analyzeSeasonalPosition(trends: SeasonalTrend[]): SeasonalPosition {
    const currentMonth = new Date().getMonth() + 1; // 1-12
    const currentTrend = trends.find(t => t.month === currentMonth)
      || SEASONAL_DEFAULTS.find(t => t.month === currentMonth)!;

    let activityLevel: string;
    if (currentTrend.activityMultiplier >= 1.3) activityLevel = 'Peak Season';
    else if (currentTrend.activityMultiplier >= 1.1) activityLevel = 'Above Average';
    else if (currentTrend.activityMultiplier >= 0.9) activityLevel = 'Normal';
    else activityLevel = 'Low Season';

    let optimalStrategy: string;
    if (currentTrend.activityMultiplier >= 1.2) {
      optimalStrategy = 'High activity period. Maximize presence and freshness. Competition is higher but so is opportunity. Invest in profile optimization now.';
    } else if (currentTrend.matchRateMultiplier >= 1.1) {
      optimalStrategy = 'Match rates are elevated. Focus on conversation quality and follow-through to capitalize on increased matching.';
    } else {
      optimalStrategy = 'Standard period. Focus on consistent activity and incremental improvements. Good time for experimentation.';
    }

    return {
      currentMonth,
      activityLevel,
      matchRateModifier: currentTrend.matchRateMultiplier,
      optimalStrategy,
    };
  }

  /**
   * Analyze competition in the user's age bracket
   */
  private analyzeCompetition(
    dynamics: MarketplaceDynamics,
    demographics: DemographicProfile
  ): CompetitionAnalysis {
    const bracket = dynamics.ageBracketCompetition;
    const ratio = bracket.maleCount > 0 && bracket.femaleCount > 0
      ? bracket.maleCount / bracket.femaleCount
      : dynamics.genderRatio;

    let ageBracketRank: string;
    if (bracket.competitionIndex >= 80) ageBracketRank = 'Very High Competition';
    else if (bracket.competitionIndex >= 60) ageBracketRank = 'High Competition';
    else if (bracket.competitionIndex >= 40) ageBracketRank = 'Moderate Competition';
    else if (bracket.competitionIndex >= 20) ageBracketRank = 'Low Competition';
    else ageBracketRank = 'Very Low Competition';

    const estimatedPercentile = 100 - bracket.competitionIndex;

    let competitorDensity: string;
    if (bracket.maleCount > 1000) competitorDensity = 'Very Dense';
    else if (bracket.maleCount > 500) competitorDensity = 'Dense';
    else if (bracket.maleCount > 200) competitorDensity = 'Moderate';
    else competitorDensity = 'Sparse';

    const differentiationFactors = this.identifyDifferentiationFactors(dynamics, demographics);

    return {
      ageBracketRank,
      estimatedPercentile,
      competitorDensity,
      differentiationFactors,
    };
  }

  /**
   * Identify key factors for standing out in the marketplace
   */
  private identifyDifferentiationFactors(
    dynamics: MarketplaceDynamics,
    demographics: DemographicProfile
  ): string[] {
    const factors: string[] = [];

    // High competition = need more differentiation
    if (dynamics.ageBracketCompetition.competitionIndex > 60) {
      factors.push('Unique photo composition and high quality');
      factors.push('Strong conversation hooks in bio');
      factors.push('Verification for trust credibility');
    }

    // Regional preferences
    if (dynamics.regionalPreferences.length > 0) {
      const region = dynamics.regionalPreferences[0];
      factors.push(...region.photoPreferences.map(p => `Regional photo preference: ${p}`));
    }

    // Standard differentiation factors
    factors.push('Professional or creative career signaling');
    factors.push('Activity and travel photos for lifestyle appeal');
    factors.push('Humor and personality in bio');

    return factors.slice(0, 6); // Top 6
  }

  /**
   * Build complete breakdown
   */
  private buildBreakdown(
    dynamics: MarketplaceDynamics,
    demographics: DemographicProfile
  ): MarketplaceBreakdown {
    return {
      genderRatio: {
        score: this.calculateSupplyDemand(dynamics),
        analysis: `Male:Female ratio is ${dynamics.genderRatio.toFixed(2)}:1. ` +
          (dynamics.genderRatio > 1.5
            ? 'Heavily male-skewed market. Must differentiate strongly.'
            : dynamics.genderRatio > 1.2
            ? 'Moderately competitive male market.'
            : 'Relatively balanced market.'),
      },
      localDensity: {
        score: dynamics.localUserDensity > 50 ? 70 : dynamics.localUserDensity > 20 ? 50 : 30,
        analysis: `User density: ~${dynamics.localUserDensity} users/km². ` +
          (dynamics.localUserDensity > 100
            ? 'High density market - many opportunities but fierce competition.'
            : dynamics.localUserDensity > 20
            ? 'Moderate density - good balance of opportunity and competition.'
            : 'Low density - limited pool. Consider expanding distance range.'),
      },
      ageCompetition: {
        score: 100 - dynamics.ageBracketCompetition.competitionIndex,
        analysis: `Age bracket ${dynamics.ageBracketCompetition.bracket}: ` +
          `${dynamics.ageBracketCompetition.maleCount} males, ${dynamics.ageBracketCompetition.femaleCount} females. ` +
          `Competition index: ${dynamics.ageBracketCompetition.competitionIndex}/100.`,
      },
      seasonalTiming: (() => {
        const pos = this.analyzeSeasonalPosition(dynamics.seasonalTrends);
        return {
          score: Math.round(pos.matchRateModifier * 50),
          analysis: `Current season: ${pos.activityLevel}. Match rate modifier: ${pos.matchRateModifier}x. ` +
            pos.optimalStrategy,
        };
      })(),
      regionalFactors: {
        score: dynamics.regionalPreferences.length > 0 ? 70 : 50,
        analysis: dynamics.regionalPreferences.length > 0
          ? `Regional data available. Key cultural factors: ${dynamics.regionalPreferences[0].culturalFactors.join(', ')}.`
          : 'No regional preference data available. Consider local cultural norms in profile strategy.',
      },
    };
  }

  /**
   * Generate marketplace-aware recommendations
   */
  private generateRecommendations(
    dynamics: MarketplaceDynamics,
    demographics: DemographicProfile,
    breakdown: MarketplaceBreakdown
  ): OptimizationRecommendation[] {
    const recs: OptimizationRecommendation[] = [];

    if (dynamics.genderRatio > 1.5) {
      recs.push({
        id: 'market-differentiate',
        category: 'strategy',
        priority: 'high',
        title: 'High-Competition Market: Differentiation Critical',
        description: 'Male-heavy market requires strong profile differentiation to stand out.',
        expectedImpact: 70,
        effort: 30,
        rationale: `With a ${dynamics.genderRatio.toFixed(1)}:1 male:female ratio, standard profiles will be lost in the crowd.`,
        actionItems: [
          'Invest in professional-quality photos',
          'Develop a unique and memorable bio',
          'Verify profile for trust advantage',
          'Use niche interests to target specific audiences',
        ],
        relatedMetrics: ['matchRate', 'exposureRate'],
        riskLevel: 'none',
      });
    }

    if (dynamics.ageBracketCompetition.competitionIndex > 70) {
      recs.push({
        id: 'market-age-competition',
        category: 'strategy',
        priority: 'high',
        title: 'High Age-Bracket Competition',
        description: `Your age bracket (${dynamics.ageBracketCompetition.bracket}) is very competitive.`,
        expectedImpact: 55,
        effort: 20,
        rationale: 'High competition in your age range means the algorithm will be more selective about who sees your profile.',
        actionItems: [
          'Focus on maximum photo quality',
          'Ensure profile is 100% complete',
          'Maintain excellent behavioral scores to edge out competitors',
          'Consider adjusting age preferences to less competitive brackets',
        ],
        relatedMetrics: ['exposureRate', 'matchRate'],
        riskLevel: 'none',
      });
    }

    const seasonal = this.analyzeSeasonalPosition(dynamics.seasonalTrends);
    if (seasonal.matchRateModifier >= 1.15) {
      recs.push({
        id: 'market-seasonal',
        category: 'timing',
        priority: 'medium',
        title: 'Capitalize on Peak Season',
        description: 'Current seasonal trends favor increased activity and investment.',
        expectedImpact: 45,
        effort: 15,
        rationale: `Match rate modifier is ${seasonal.matchRateModifier}x. Higher activity period means more opportunity.`,
        actionItems: [
          'Increase daily activity during peak season',
          'Refresh profile photos now for maximum impact',
          'Be more responsive to messages during high-traffic periods',
        ],
        relatedMetrics: ['matchRate', 'exposureRate'],
        riskLevel: 'none',
      });
    }

    if (dynamics.localUserDensity < 20) {
      recs.push({
        id: 'market-density',
        category: 'strategy',
        priority: 'medium',
        title: 'Low Density Market Strategy',
        description: 'Limited local user pool requires broader approach.',
        expectedImpact: 40,
        effort: 10,
        rationale: 'Low user density means fewer potential matches. Optimize for broader appeal.',
        actionItems: [
          'Consider expanding distance preference',
          'Be less restrictive with age filters',
          'Focus on match quality over quantity',
          'Consider Passport feature for access to larger markets',
        ],
        relatedMetrics: ['matchRate', 'exposureRate'],
        riskLevel: 'low',
      });
    }

    return recs.sort((a, b) => b.expectedImpact - a.expectedImpact);
  }
}
