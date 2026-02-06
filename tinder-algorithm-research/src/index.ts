/**
 * Tinder Algorithm Optimization Research Framework
 *
 * Main entry point and orchestrator that coordinates all analysis
 * modules to generate comprehensive optimization reports.
 *
 * @module TinderAlgorithmResearch
 */

// ─── Core Types ──────────────────────────────────────────────────────────────
export * from './models/types';

// ─── Configuration ───────────────────────────────────────────────────────────
export * from './config/defaults';

// ─── Utilities ───────────────────────────────────────────────────────────────
export * from './utils/math';
export * from './utils/scoring';
export * from './utils/validators';

// ─── Modules ─────────────────────────────────────────────────────────────────
export { ProfileOptimizer, ProfileOptimizationReport } from './modules/profile';
export { DemographicAnalyzer } from './modules/profile/DemographicAnalyzer';
export { PhotoAnalyzer } from './modules/profile/PhotoAnalyzer';
export { BioAnalyzer } from './modules/profile/BioAnalyzer';

export { BehavioralOptimizer, BehavioralOptimizationReport } from './modules/behavioral';
export { SwipingAnalyzer } from './modules/behavioral/SwipingAnalyzer';
export { UsageAnalyzer } from './modules/behavioral/UsageAnalyzer';
export { MessagingAnalyzer } from './modules/behavioral/MessagingAnalyzer';
export { ProfileEditingAnalyzer } from './modules/behavioral/ProfileEditingAnalyzer';

export { DesirabilityScorer, DesirabilityReport } from './modules/scoring';
export { ExperimentEngine } from './modules/experimental';
export { MarketplaceAnalyzer, MarketplaceAnalysis } from './modules/marketplace';
export { StrategyEngine, StrategyReport } from './modules/strategy';

// ─── Main Orchestrator ───────────────────────────────────────────────────────

import {
  ProfileData,
  BehavioralData,
  ExposureMetrics,
  MatchingMetrics,
  EngagementMetrics,
  MarketplaceDynamics,
  PerformanceSummary,
  OptimizationPlan,
  OptimizationRecommendation,
} from './models/types';

import { ProfileOptimizer, ProfileOptimizationReport } from './modules/profile';
import { BehavioralOptimizer, BehavioralOptimizationReport } from './modules/behavioral';
import { DesirabilityScorer, DesirabilityReport } from './modules/scoring';
import { ExperimentEngine } from './modules/experimental';
import { MarketplaceAnalyzer, MarketplaceAnalysis } from './modules/marketplace';
import { StrategyEngine, StrategyReport } from './modules/strategy';
import { validateProfileData, validateBehavioralData } from './utils/validators';
import { tierLabel } from './utils/scoring';

/**
 * Complete analysis report from all framework modules
 */
export interface ComprehensiveReport {
  generatedAt: Date;
  profileReport: ProfileOptimizationReport;
  behavioralReport: BehavioralOptimizationReport;
  desirabilityReport: DesirabilityReport;
  marketplaceReport: MarketplaceAnalysis;
  strategyReport: StrategyReport;
  allRecommendations: OptimizationRecommendation[];
  executiveSummary: string;
  validationWarnings: string[];
}

/**
 * Main orchestrator class for the research framework
 */
export class TinderAlgorithmResearchFramework {
  private profileOptimizer: ProfileOptimizer;
  private behavioralOptimizer: BehavioralOptimizer;
  private desirabilityScorer: DesirabilityScorer;
  private experimentEngine: ExperimentEngine;
  private marketplaceAnalyzer: MarketplaceAnalyzer;
  private strategyEngine: StrategyEngine;

  constructor() {
    this.profileOptimizer = new ProfileOptimizer();
    this.behavioralOptimizer = new BehavioralOptimizer();
    this.desirabilityScorer = new DesirabilityScorer();
    this.experimentEngine = new ExperimentEngine();
    this.marketplaceAnalyzer = new MarketplaceAnalyzer();
    this.strategyEngine = new StrategyEngine();
  }

  /**
   * Run complete analysis across all modules
   */
  runComprehensiveAnalysis(
    profile: ProfileData,
    behavior: BehavioralData,
    exposure: ExposureMetrics,
    matching: MatchingMetrics,
    engagement: EngagementMetrics,
    marketplace: MarketplaceDynamics
  ): ComprehensiveReport {
    // Validate inputs
    const profileValidation = validateProfileData(profile);
    const behaviorValidation = validateBehavioralData(behavior);
    const validationWarnings = [
      ...profileValidation.warnings,
      ...profileValidation.errors,
      ...behaviorValidation.warnings,
      ...behaviorValidation.errors,
    ];

    // Run all analyses
    const profileReport = this.profileOptimizer.analyzeProfile(profile);
    const behavioralReport = this.behavioralOptimizer.analyzeBehavior(behavior);
    const desirabilityReport = this.desirabilityScorer.calculateScore(
      profile, behavior, exposure, matching, engagement
    );
    const marketplaceReport = this.marketplaceAnalyzer.analyze(
      marketplace, profile.demographics
    );
    const strategyReport = this.strategyEngine.generateStrategy(
      desirabilityReport.score,
      profile,
      behavior,
      [
        ...profileReport.topRecommendations,
        ...behavioralReport.topRecommendations,
        ...marketplaceReport.recommendations,
      ]
    );

    // Compile all recommendations
    const allRecommendations = [
      ...profileReport.topRecommendations,
      ...behavioralReport.topRecommendations,
      ...marketplaceReport.recommendations,
    ].sort((a, b) => b.expectedImpact - a.expectedImpact);

    // Generate executive summary
    const executiveSummary = this.generateExecutiveSummary(
      profileReport,
      behavioralReport,
      desirabilityReport,
      marketplaceReport,
      allRecommendations
    );

    return {
      generatedAt: new Date(),
      profileReport,
      behavioralReport,
      desirabilityReport,
      marketplaceReport,
      strategyReport,
      allRecommendations,
      executiveSummary,
      validationWarnings,
    };
  }

  /**
   * Get the experiment engine for A/B testing
   */
  getExperimentEngine(): ExperimentEngine {
    return this.experimentEngine;
  }

  /**
   * Get pre-designed experiment templates
   */
  getExperimentTemplates() {
    return this.experimentEngine.getExperimentTemplates();
  }

  /**
   * Generate executive summary
   */
  private generateExecutiveSummary(
    profile: ProfileOptimizationReport,
    behavioral: BehavioralOptimizationReport,
    desirability: DesirabilityReport,
    marketplace: MarketplaceAnalysis,
    recommendations: OptimizationRecommendation[]
  ): string {
    const lines: string[] = [];

    lines.push('═══════════════════════════════════════════════════════════════════');
    lines.push('  TINDER ALGORITHM OPTIMIZATION RESEARCH FRAMEWORK');
    lines.push('  Comprehensive Analysis Report');
    lines.push('═══════════════════════════════════════════════════════════════════');
    lines.push('');

    // Overall Score
    lines.push(`DESIRABILITY SCORE: ${desirability.score.overall}/1000`);
    lines.push(`TIER: ${tierLabel(desirability.score.tier)}`);
    lines.push(`CONFIDENCE: ${(desirability.score.confidence * 100).toFixed(0)}%`);
    lines.push(`TREND: ${desirability.score.trend}`);
    lines.push('');

    // Component Scores
    lines.push('── COMPONENT SCORES ─────────────────────────────────────────────');
    lines.push(`  Profile Quality:      ${profile.overallScore}/100`);
    lines.push(`    Photos:             ${profile.photoAnalysis.overallScore}/100`);
    lines.push(`    Bio:                ${profile.bioAnalysis.overallScore}/100`);
    lines.push(`    Demographics:       ${profile.demographicAnalysis.overallScore}/100`);
    lines.push(`  Behavioral Health:    ${behavioral.overallScore}/100`);
    lines.push(`    Swiping:            ${behavioral.swipingAnalysis.overallScore}/100`);
    lines.push(`    Usage:              ${behavioral.usageAnalysis.overallScore}/100`);
    lines.push(`    Messaging:          ${behavioral.messagingAnalysis.overallScore}/100`);
    lines.push(`    Profile Editing:    ${behavioral.editingAnalysis.overallScore}/100`);
    lines.push(`  Marketplace Position: ${100 - marketplace.overallCompetitiveness}/100`);
    lines.push('');

    // Active Boosts & Penalties
    if (desirability.activeBoosts.length > 0) {
      lines.push('── ACTIVE BOOSTS ────────────────────────────────────────────────');
      for (const boost of desirability.activeBoosts) {
        lines.push(`  [+${((boost.multiplier - 1) * 100).toFixed(0)}%] ${boost.description} (${boost.remainingDays}d remaining)`);
      }
      lines.push('');
    }

    if (desirability.activePenalties.length > 0) {
      lines.push('── ACTIVE PENALTIES ─────────────────────────────────────────────');
      for (const penalty of desirability.activePenalties) {
        lines.push(`  [${penalty.severity.toUpperCase()}] ${penalty.description}`);
        lines.push(`    Remediation: ${penalty.remediation}`);
      }
      lines.push('');
    }

    // Top Recommendations
    lines.push('── TOP RECOMMENDATIONS ──────────────────────────────────────────');
    const topRecs = recommendations.slice(0, 5);
    for (let i = 0; i < topRecs.length; i++) {
      const rec = topRecs[i];
      lines.push(`  ${i + 1}. [${rec.priority.toUpperCase()}] ${rec.title}`);
      lines.push(`     Impact: ${rec.expectedImpact}/100 | Effort: ${rec.effort}/100`);
      lines.push(`     ${rec.description}`);
    }
    lines.push('');

    // Projected Score
    lines.push(`── PROJECTION ───────────────────────────────────────────────────`);
    lines.push(`  Current Score:    ${desirability.score.overall}/1000`);
    lines.push(`  Projected Score:  ${desirability.projectedScore}/1000`);
    lines.push(`  (After boost expiry and without changes)`);
    lines.push('');

    lines.push('═══════════════════════════════════════════════════════════════════');

    return lines.join('\n');
  }
}
