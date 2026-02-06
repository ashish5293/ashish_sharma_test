/**
 * Experimental A/B Testing Framework
 *
 * Provides tools for designing, tracking, and analyzing
 * experiments to reverse-engineer algorithm behavior.
 *
 * Research Goals:
 * - Enable systematic A/B testing of profile and behavioral variables
 * - Track performance metrics during experiments
 * - Analyze statistical significance of results
 * - Generate evidence-based recommendations
 */

import {
  Experiment,
  ExperimentStatus,
  ExperimentVariable,
  ExperimentCondition,
  ExperimentResults,
  PerformanceSummary,
} from '../../models/types';
import { mean, standardDeviation, pearsonCorrelation } from '../../utils/math';

export interface ExperimentDesign {
  name: string;
  hypothesis: string;
  variable: ExperimentVariable;
  controlDescription: string;
  treatmentDescription: string;
  controlParams: Record<string, unknown>;
  treatmentParams: Record<string, unknown>;
  metricsToTrack: string[];
  minimumDurationDays: number;
  minimumSampleSize: number;
}

export interface ExperimentTracker {
  experimentId: string;
  dataPoints: ExperimentDataPoint[];
  startDate: Date;
  currentPhase: 'control' | 'treatment';
}

export interface ExperimentDataPoint {
  date: Date;
  phase: 'control' | 'treatment';
  metrics: Record<string, number>;
}

export class ExperimentEngine {
  private experiments: Map<string, Experiment> = new Map();
  private trackers: Map<string, ExperimentTracker> = new Map();

  /**
   * Create a new experiment from a design specification
   */
  createExperiment(design: ExperimentDesign): Experiment {
    const id = `exp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const experiment: Experiment = {
      id,
      name: design.name,
      hypothesis: design.hypothesis,
      status: ExperimentStatus.PLANNED,
      variable: design.variable,
      control: {
        name: 'Control',
        description: design.controlDescription,
        parameters: design.controlParams,
      },
      treatment: {
        name: 'Treatment',
        description: design.treatmentDescription,
        parameters: design.treatmentParams,
      },
      metrics: design.metricsToTrack,
    };

    this.experiments.set(id, experiment);
    return experiment;
  }

  /**
   * Start an experiment
   */
  startExperiment(experimentId: string): ExperimentTracker {
    const experiment = this.experiments.get(experimentId);
    if (!experiment) throw new Error(`Experiment ${experimentId} not found`);

    experiment.status = ExperimentStatus.RUNNING;
    experiment.startDate = new Date();

    const tracker: ExperimentTracker = {
      experimentId,
      dataPoints: [],
      startDate: new Date(),
      currentPhase: 'control',
    };

    this.trackers.set(experimentId, tracker);
    return tracker;
  }

  /**
   * Record a data point for an active experiment
   */
  recordDataPoint(
    experimentId: string,
    metrics: Record<string, number>,
    phase?: 'control' | 'treatment'
  ): void {
    const tracker = this.trackers.get(experimentId);
    if (!tracker) throw new Error(`No active tracker for experiment ${experimentId}`);

    tracker.dataPoints.push({
      date: new Date(),
      phase: phase || tracker.currentPhase,
      metrics,
    });
  }

  /**
   * Switch experiment from control to treatment phase
   */
  switchToTreatment(experimentId: string): void {
    const tracker = this.trackers.get(experimentId);
    if (!tracker) throw new Error(`No active tracker for experiment ${experimentId}`);
    tracker.currentPhase = 'treatment';
  }

  /**
   * Analyze experiment results
   */
  analyzeExperiment(experimentId: string): ExperimentResults {
    const experiment = this.experiments.get(experimentId);
    const tracker = this.trackers.get(experimentId);

    if (!experiment || !tracker) {
      throw new Error(`Experiment ${experimentId} not found or not tracked`);
    }

    const controlPoints = tracker.dataPoints.filter(d => d.phase === 'control');
    const treatmentPoints = tracker.dataPoints.filter(d => d.phase === 'treatment');

    if (controlPoints.length < 3 || treatmentPoints.length < 3) {
      return {
        controlMetrics: this.aggregateMetrics(controlPoints),
        treatmentMetrics: this.aggregateMetrics(treatmentPoints),
        significanceLevel: 0,
        effectSize: 0,
        conclusion: 'Insufficient data for statistical analysis. Need at least 3 data points per phase.',
        recommendations: ['Continue collecting data before drawing conclusions.'],
      };
    }

    const controlMetrics = this.aggregateMetrics(controlPoints);
    const treatmentMetrics = this.aggregateMetrics(treatmentPoints);

    // Calculate effect sizes for each metric
    const effects: Record<string, number> = {};
    const significances: Record<string, number> = {};

    for (const metric of experiment.metrics) {
      const controlValues = controlPoints.map(p => p.metrics[metric] || 0);
      const treatmentValues = treatmentPoints.map(p => p.metrics[metric] || 0);

      effects[metric] = this.calculateCohenD(controlValues, treatmentValues);
      significances[metric] = this.calculateSignificance(controlValues, treatmentValues);
    }

    // Overall effect size (average absolute effects)
    const effectSizes = Object.values(effects).map(Math.abs);
    const overallEffect = effectSizes.length > 0 ? mean(effectSizes) : 0;

    // Overall significance (minimum significance across metrics)
    const significanceLevels = Object.values(significances);
    const overallSignificance = significanceLevels.length > 0
      ? Math.min(...significanceLevels)
      : 0;

    // Generate conclusion
    const conclusion = this.generateConclusion(
      experiment, controlMetrics, treatmentMetrics, effects, overallSignificance
    );

    // Generate recommendations
    const recommendations = this.generateExperimentRecommendations(
      experiment, effects, overallSignificance
    );

    const results: ExperimentResults = {
      controlMetrics,
      treatmentMetrics,
      significanceLevel: overallSignificance,
      effectSize: overallEffect,
      conclusion,
      recommendations,
    };

    experiment.results = results;
    experiment.status = ExperimentStatus.ANALYZED;
    experiment.endDate = new Date();

    return results;
  }

  /**
   * Get pre-designed experiment templates for common tests
   */
  getExperimentTemplates(): ExperimentDesign[] {
    return [
      {
        name: 'Photo Order Impact',
        hypothesis: 'Reordering photos to lead with strongest headshot will improve match rate',
        variable: {
          name: 'photo_order',
          category: 'profile',
          description: 'Order of photos in profile gallery',
        },
        controlDescription: 'Current photo order',
        treatmentDescription: 'Optimized order: best headshot first, full body second, activities third',
        controlParams: { order: 'current' },
        treatmentParams: { order: 'optimized' },
        metricsToTrack: ['matchRate', 'incomingLikeRate', 'profileViewTime'],
        minimumDurationDays: 7,
        minimumSampleSize: 50,
      },
      {
        name: 'Bio Style Comparison',
        hypothesis: 'A bio with conversation hooks will increase message reply rate',
        variable: {
          name: 'bio_style',
          category: 'profile',
          description: 'Bio content style and structure',
        },
        controlDescription: 'Current bio content',
        treatmentDescription: 'Bio rewritten with specific conversation hooks and questions',
        controlParams: { style: 'current' },
        treatmentParams: { style: 'hook_focused' },
        metricsToTrack: ['matchRate', 'messageReplyRate', 'conversationDepth'],
        minimumDurationDays: 7,
        minimumSampleSize: 30,
      },
      {
        name: 'Swipe Selectiveness Calibration',
        hypothesis: 'Reducing right swipe ratio to 30-40% will improve match quality and rate',
        variable: {
          name: 'swipe_ratio',
          category: 'behavioral',
          description: 'Right swipe percentage target',
        },
        controlDescription: 'Current swiping pattern',
        treatmentDescription: 'Controlled selective swiping at 30-40% right swipe ratio',
        controlParams: { ratio: 'current' },
        treatmentParams: { ratio: 0.35 },
        metricsToTrack: ['matchRate', 'matchQuality', 'exposureEstimate'],
        minimumDurationDays: 10,
        minimumSampleSize: 100,
      },
      {
        name: 'First Message Strategy',
        hypothesis: 'Personalized first messages improve reply rate over generic openers',
        variable: {
          name: 'message_style',
          category: 'messaging',
          description: 'First message approach',
        },
        controlDescription: 'Standard casual greeting',
        treatmentDescription: 'Personalized message referencing specific profile element',
        controlParams: { style: 'generic' },
        treatmentParams: { style: 'personalized' },
        metricsToTrack: ['replyRate', 'conversationDepth', 'unmatchRate'],
        minimumDurationDays: 14,
        minimumSampleSize: 20,
      },
      {
        name: 'Activity Frequency Impact',
        hypothesis: 'Multiple short daily sessions improve exposure vs single long session',
        variable: {
          name: 'session_pattern',
          category: 'behavioral',
          description: 'Daily usage session pattern',
        },
        controlDescription: 'Single long session per day',
        treatmentDescription: '3 short sessions (morning, afternoon, evening)',
        controlParams: { sessions: 1, totalMinutes: 30 },
        treatmentParams: { sessions: 3, totalMinutes: 30 },
        metricsToTrack: ['estimatedExposure', 'matchRate', 'incomingLikeRate'],
        minimumDurationDays: 7,
        minimumSampleSize: 50,
      },
      {
        name: 'Profile Refresh Timing',
        hypothesis: 'Refreshing 1-2 photos triggers temporary exposure boost',
        variable: {
          name: 'photo_refresh',
          category: 'profile',
          description: 'Photo replacement behavior',
        },
        controlDescription: 'No photo changes',
        treatmentDescription: 'Replace 1-2 photos with new high-quality images',
        controlParams: { refresh: false },
        treatmentParams: { refresh: true, count: 2 },
        metricsToTrack: ['estimatedExposure', 'matchRate', 'incomingLikeRate'],
        minimumDurationDays: 5,
        minimumSampleSize: 30,
      },
    ];
  }

  /**
   * Aggregate metrics from data points
   */
  private aggregateMetrics(dataPoints: ExperimentDataPoint[]): Record<string, number> {
    if (dataPoints.length === 0) return {};

    const allMetricKeys = new Set<string>();
    dataPoints.forEach(dp => Object.keys(dp.metrics).forEach(k => allMetricKeys.add(k)));

    const aggregated: Record<string, number> = {};
    for (const key of allMetricKeys) {
      const values = dataPoints.map(dp => dp.metrics[key] || 0);
      aggregated[key] = mean(values);
    }

    return aggregated;
  }

  /**
   * Calculate Cohen's d effect size
   */
  private calculateCohenD(control: number[], treatment: number[]): number {
    const controlMean = mean(control);
    const treatmentMean = mean(treatment);
    const controlSD = standardDeviation(control);
    const treatmentSD = standardDeviation(treatment);

    const pooledSD = Math.sqrt(
      ((control.length - 1) * controlSD * controlSD + (treatment.length - 1) * treatmentSD * treatmentSD) /
      (control.length + treatment.length - 2)
    );

    return pooledSD === 0 ? 0 : (treatmentMean - controlMean) / pooledSD;
  }

  /**
   * Calculate significance level using simple t-test approximation
   */
  private calculateSignificance(control: number[], treatment: number[]): number {
    const controlMean = mean(control);
    const treatmentMean = mean(treatment);
    const controlSD = standardDeviation(control);
    const treatmentSD = standardDeviation(treatment);

    const se = Math.sqrt(
      (controlSD * controlSD) / control.length +
      (treatmentSD * treatmentSD) / treatment.length
    );

    if (se === 0) return 0;

    const tStat = Math.abs(treatmentMean - controlMean) / se;

    // Approximate p-value from t-statistic (simplified)
    // For proper analysis, use a statistical library
    if (tStat > 3.29) return 0.001;
    if (tStat > 2.576) return 0.01;
    if (tStat > 1.96) return 0.05;
    if (tStat > 1.645) return 0.10;
    return 0.5; // Not significant
  }

  /**
   * Generate experiment conclusion
   */
  private generateConclusion(
    experiment: Experiment,
    controlMetrics: Record<string, number>,
    treatmentMetrics: Record<string, number>,
    effects: Record<string, number>,
    significance: number
  ): string {
    const parts: string[] = [];

    parts.push(`Experiment: ${experiment.name}`);
    parts.push(`Hypothesis: ${experiment.hypothesis}`);
    parts.push('');

    if (significance <= 0.05) {
      parts.push('RESULT: Statistically significant differences detected.');
    } else if (significance <= 0.10) {
      parts.push('RESULT: Marginally significant differences detected. More data recommended.');
    } else {
      parts.push('RESULT: No statistically significant differences detected.');
    }

    for (const metric of experiment.metrics) {
      const control = controlMetrics[metric] || 0;
      const treatment = treatmentMetrics[metric] || 0;
      const effect = effects[metric] || 0;
      const change = control !== 0 ? ((treatment - control) / control * 100).toFixed(1) : 'N/A';

      parts.push(`  ${metric}: Control=${control.toFixed(3)}, Treatment=${treatment.toFixed(3)} (${change}% change, effect=${effect.toFixed(2)})`);
    }

    return parts.join('\n');
  }

  /**
   * Generate recommendations from experiment results
   */
  private generateExperimentRecommendations(
    experiment: Experiment,
    effects: Record<string, number>,
    significance: number
  ): string[] {
    const recs: string[] = [];

    if (significance > 0.10) {
      recs.push('Continue data collection - results not yet statistically significant.');
      recs.push('Consider extending experiment duration or increasing sample size.');
      return recs;
    }

    const positiveEffects = Object.entries(effects).filter(([_, d]) => d > 0.2);
    const negativeEffects = Object.entries(effects).filter(([_, d]) => d < -0.2);

    if (positiveEffects.length > negativeEffects.length) {
      recs.push(`Treatment condition shows improvement. Consider adopting ${experiment.treatment.description}.`);
      for (const [metric, d] of positiveEffects) {
        recs.push(`  - ${metric} improved with effect size ${d.toFixed(2)}`);
      }
    } else if (negativeEffects.length > positiveEffects.length) {
      recs.push('Treatment condition shows degradation. Maintain control condition.');
      for (const [metric, d] of negativeEffects) {
        recs.push(`  - ${metric} declined with effect size ${d.toFixed(2)}`);
      }
    } else {
      recs.push('Mixed results. Consider testing individual components of the treatment separately.');
    }

    return recs;
  }

  /**
   * List all experiments
   */
  listExperiments(): Experiment[] {
    return Array.from(this.experiments.values());
  }

  /**
   * Get a specific experiment
   */
  getExperiment(id: string): Experiment | undefined {
    return this.experiments.get(id);
  }
}
