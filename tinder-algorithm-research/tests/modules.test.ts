import { PhotoCategory } from '../src/models/types';
import { PhotoAnalyzer } from '../src/modules/profile/PhotoAnalyzer';
import { BioAnalyzer } from '../src/modules/profile/BioAnalyzer';
import { SwipingAnalyzer } from '../src/modules/behavioral/SwipingAnalyzer';
import { ExperimentEngine } from '../src/modules/experimental/ExperimentEngine';

describe('Module Integration Tests', () => {
  describe('PhotoAnalyzer', () => {
    const analyzer = new PhotoAnalyzer();

    it('should analyze a photo portfolio', () => {
      const result = analyzer.analyze({
        photos: [
          {
            position: 0,
            category: PhotoCategory.HEADSHOT,
            quality: { resolution: 85, lighting: 80, clarity: 90, facialVisibility: 95, compositionScore: 75, diversityContribution: 30, overallScore: 82 },
            uploadedAt: new Date(),
            isVerificationPhoto: false,
          },
          {
            position: 1,
            category: PhotoCategory.FULL_BODY,
            quality: { resolution: 75, lighting: 70, clarity: 80, facialVisibility: 70, compositionScore: 65, diversityContribution: 40, overallScore: 70 },
            uploadedAt: new Date(),
            isVerificationPhoto: false,
          },
          {
            position: 2,
            category: PhotoCategory.ACTIVITY,
            quality: { resolution: 70, lighting: 75, clarity: 70, facialVisibility: 50, compositionScore: 70, diversityContribution: 50, overallScore: 65 },
            uploadedAt: new Date(),
            isVerificationPhoto: false,
          },
        ],
        totalCount: 3,
        lastUpdated: new Date(),
        orderingStrategy: 'manual',
      });

      expect(result.overallScore).toBeGreaterThan(0);
      expect(result.overallScore).toBeLessThanOrEqual(100);
      expect(result.countScore).toBeGreaterThanOrEqual(0);
      expect(result.qualityScore).toBeGreaterThan(0);
      expect(result.diversityScore).toBeGreaterThan(0);
      expect(result.breakdown).toBeDefined();
    });

    it('should generate recommendations for few photos', () => {
      const result = analyzer.analyze({
        photos: [
          {
            position: 0,
            category: PhotoCategory.HEADSHOT,
            quality: { resolution: 50, lighting: 50, clarity: 50, facialVisibility: 50, compositionScore: 50, diversityContribution: 20, overallScore: 50 },
            uploadedAt: new Date(),
            isVerificationPhoto: false,
          },
        ],
        totalCount: 1,
        lastUpdated: new Date(),
        orderingStrategy: 'manual',
      });

      expect(result.recommendations.length).toBeGreaterThan(0);
      expect(result.recommendations.some(r => r.id === 'photo-count')).toBe(true);
    });
  });

  describe('BioAnalyzer', () => {
    const analyzer = new BioAnalyzer();

    it('should analyze a good bio', () => {
      const result = analyzer.analyze({
        text: 'Software engineer who somehow still has time to cook. Tell me your best travel story?',
        length: 84,
        readabilityScore: 72,
        sentimentScore: 0.3,
        humorIndicators: 60,
        hookStrength: 70,
        spamLikelihood: 5,
        keywords: ['software engineer', 'cook', 'travel'],
      });

      expect(result.overallScore).toBeGreaterThan(50);
      expect(result.spamRiskScore).toBeLessThan(30);
      expect(result.hookScore).toBeGreaterThan(40);
    });

    it('should detect spam-like bio', () => {
      const result = analyzer.analyze({
        text: 'Just ask. Swipe right. Follow me on insta.',
        length: 42,
        readabilityScore: 80,
        sentimentScore: 0,
        humorIndicators: 0,
        hookStrength: 5,
        spamLikelihood: 80,
        keywords: [],
      });

      expect(result.spamRiskScore).toBeGreaterThan(50);
      expect(result.authenticityScore).toBeLessThan(50);
    });

    it('should handle empty bio', () => {
      const result = analyzer.analyze({
        text: '',
        length: 0,
        readabilityScore: 0,
        sentimentScore: 0,
        humorIndicators: 0,
        hookStrength: 0,
        spamLikelihood: 0,
        keywords: [],
      });

      expect(result.overallScore).toBeLessThan(20);
      expect(result.recommendations.some(r => r.id === 'bio-empty')).toBe(true);
    });
  });

  describe('SwipingAnalyzer', () => {
    const analyzer = new SwipingAnalyzer();

    it('should analyze healthy swiping', () => {
      const result = analyzer.analyze({
        totalSwipes: 1000,
        rightSwipes: 350,
        leftSwipes: 630,
        superLikes: 20,
        rightSwipeRatio: 0.35,
        averageSwipeSpeed: 3.5,
        averageDwellTime: 4.0,
        selectivenessScore: 75,
        selectivenessConsistency: 80,
        dailySwipeHistory: Array.from({ length: 14 }, (_, i) => ({
          date: new Date(Date.now() - (13 - i) * 86400000),
          rightSwipes: 25,
          leftSwipes: 45,
          superLikes: 1,
          totalViewed: 71,
          matchesFromSwipes: 3,
          averageDwellTime: 4.0,
        })),
      });

      expect(result.overallScore).toBeGreaterThan(60);
      expect(result.penaltyRisk).toBeLessThan(30);
      expect(result.selectivenessScore).toBeGreaterThan(50);
    });

    it('should detect mass swiping', () => {
      const result = analyzer.analyze({
        totalSwipes: 2000,
        rightSwipes: 1800,
        leftSwipes: 190,
        superLikes: 10,
        rightSwipeRatio: 0.90,
        averageSwipeSpeed: 0.5,
        averageDwellTime: 0.8,
        selectivenessScore: 10,
        selectivenessConsistency: 20,
        dailySwipeHistory: Array.from({ length: 7 }, (_, i) => ({
          date: new Date(Date.now() - (6 - i) * 86400000),
          rightSwipes: 250,
          leftSwipes: 30,
          superLikes: 1,
          totalViewed: 281,
          matchesFromSwipes: 1,
          averageDwellTime: 0.8,
        })),
      });

      expect(result.penaltyRisk).toBeGreaterThan(50);
      expect(result.selectivenessScore).toBeLessThan(30);
      expect(result.recommendations.some(r => r.id === 'swipe-selective')).toBe(true);
    });
  });

  describe('ExperimentEngine', () => {
    const engine = new ExperimentEngine();

    it('should create experiments from templates', () => {
      const templates = engine.getExperimentTemplates();
      expect(templates.length).toBeGreaterThan(0);

      const experiment = engine.createExperiment(templates[0]);
      expect(experiment.id).toBeDefined();
      expect(experiment.status).toBe('planned');
    });

    it('should track experiment data', () => {
      const templates = engine.getExperimentTemplates();
      const experiment = engine.createExperiment(templates[0]);

      const tracker = engine.startExperiment(experiment.id);
      expect(tracker.currentPhase).toBe('control');

      engine.recordDataPoint(experiment.id, { matchRate: 0.05, incomingLikeRate: 0.03 });
      engine.recordDataPoint(experiment.id, { matchRate: 0.06, incomingLikeRate: 0.04 });
      engine.recordDataPoint(experiment.id, { matchRate: 0.05, incomingLikeRate: 0.035 });

      engine.switchToTreatment(experiment.id);

      engine.recordDataPoint(experiment.id, { matchRate: 0.08, incomingLikeRate: 0.05 });
      engine.recordDataPoint(experiment.id, { matchRate: 0.09, incomingLikeRate: 0.06 });
      engine.recordDataPoint(experiment.id, { matchRate: 0.07, incomingLikeRate: 0.055 });

      const results = engine.analyzeExperiment(experiment.id);
      expect(results).toBeDefined();
      expect(results.conclusion).toBeDefined();
      expect(results.recommendations.length).toBeGreaterThan(0);
    });

    it('should list experiments', () => {
      const experiments = engine.listExperiments();
      expect(experiments.length).toBeGreaterThan(0);
    });
  });
});
