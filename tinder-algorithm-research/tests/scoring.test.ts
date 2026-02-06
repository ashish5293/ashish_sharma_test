import {
  determineTier,
  determineMetricTrend,
  buildDesirabilityScore,
  normalizeScore,
  averageScores,
  applyMultiplier,
  tierLabel,
} from '../src/utils/scoring';
import {
  ScoreTier,
  MetricTrend,
  DesirabilityComponents,
  ScoreSnapshot,
} from '../src/models/types';

describe('Scoring Utilities', () => {
  describe('determineTier', () => {
    it('should return correct tiers for score ranges', () => {
      expect(determineTier(900)).toBe(ScoreTier.ELITE);
      expect(determineTier(750)).toBe(ScoreTier.HIGH);
      expect(determineTier(600)).toBe(ScoreTier.ABOVE_AVERAGE);
      expect(determineTier(450)).toBe(ScoreTier.AVERAGE);
      expect(determineTier(300)).toBe(ScoreTier.BELOW_AVERAGE);
      expect(determineTier(150)).toBe(ScoreTier.LOW);
      expect(determineTier(50)).toBe(ScoreTier.PENALIZED);
    });

    it('should handle boundary values', () => {
      expect(determineTier(850)).toBe(ScoreTier.ELITE);
      expect(determineTier(849)).toBe(ScoreTier.HIGH);
      expect(determineTier(0)).toBe(ScoreTier.PENALIZED);
      expect(determineTier(1000)).toBe(ScoreTier.ELITE);
    });
  });

  describe('determineMetricTrend', () => {
    it('should return insufficient data for small snapshots', () => {
      const snapshots: ScoreSnapshot[] = [
        { timestamp: new Date(), score: 500, tier: ScoreTier.AVERAGE },
      ];
      expect(determineMetricTrend(snapshots)).toBe(MetricTrend.INSUFFICIENT_DATA);
    });

    it('should detect increasing trend', () => {
      const snapshots: ScoreSnapshot[] = Array.from({ length: 10 }, (_, i) => ({
        timestamp: new Date(Date.now() + i * 86400000),
        score: 400 + i * 20,
        tier: ScoreTier.AVERAGE,
      }));
      const trend = determineMetricTrend(snapshots);
      expect([MetricTrend.INCREASING, MetricTrend.VOLATILE]).toContain(trend);
    });

    it('should detect stable trend', () => {
      const snapshots: ScoreSnapshot[] = Array.from({ length: 10 }, (_, i) => ({
        timestamp: new Date(Date.now() + i * 86400000),
        score: 500,
        tier: ScoreTier.AVERAGE,
      }));
      expect(determineMetricTrend(snapshots)).toBe(MetricTrend.STABLE);
    });
  });

  describe('buildDesirabilityScore', () => {
    it('should build a valid score from components', () => {
      const components: DesirabilityComponents = {
        profileQuality: 70,
        photoScore: 80,
        behaviorScore: 65,
        engagementScore: 75,
        trustScore: 85,
        popularityScore: 60,
      };

      const weights = {
        profileQuality: 0.15,
        photoAttractiveness: 0.25,
        behavioralHealth: 0.15,
        engagementSuccess: 0.20,
        trustCredibility: 0.10,
        popularitySignals: 0.10,
      };

      const score = buildDesirabilityScore(components, weights);
      expect(score.overall).toBeGreaterThan(0);
      expect(score.overall).toBeLessThanOrEqual(1000);
      expect(score.tier).toBeDefined();
      expect(score.confidence).toBeGreaterThan(0);
    });

    it('should produce higher score for better components', () => {
      const lowComponents: DesirabilityComponents = {
        profileQuality: 30,
        photoScore: 30,
        behaviorScore: 30,
        engagementScore: 30,
        trustScore: 30,
        popularityScore: 30,
      };

      const highComponents: DesirabilityComponents = {
        profileQuality: 90,
        photoScore: 90,
        behaviorScore: 90,
        engagementScore: 90,
        trustScore: 90,
        popularityScore: 90,
      };

      const weights = {
        profileQuality: 0.15,
        photoAttractiveness: 0.25,
        behavioralHealth: 0.15,
        engagementSuccess: 0.20,
        trustCredibility: 0.10,
        popularitySignals: 0.10,
      };

      const lowScore = buildDesirabilityScore(lowComponents, weights);
      const highScore = buildDesirabilityScore(highComponents, weights);

      expect(highScore.overall).toBeGreaterThan(lowScore.overall);
    });
  });

  describe('normalizeScore', () => {
    it('should normalize within range', () => {
      expect(normalizeScore(5, 0, 10)).toBe(50);
      expect(normalizeScore(0, 0, 10)).toBe(0);
      expect(normalizeScore(10, 0, 10)).toBe(100);
    });

    it('should handle inversion', () => {
      expect(normalizeScore(0, 0, 10, true)).toBe(100);
      expect(normalizeScore(10, 0, 10, true)).toBe(0);
    });
  });

  describe('averageScores', () => {
    it('should average scores correctly', () => {
      expect(averageScores(60, 80)).toBe(70);
      expect(averageScores(100, 0)).toBe(50);
    });

    it('should clamp to 0-100', () => {
      expect(averageScores(150, 50)).toBe(100);
    });
  });

  describe('applyMultiplier', () => {
    it('should apply multiplier', () => {
      expect(applyMultiplier(500, 1.5)).toBe(750);
      expect(applyMultiplier(500, 0.5)).toBe(250);
    });

    it('should clamp results', () => {
      expect(applyMultiplier(900, 2)).toBe(1000);
      expect(applyMultiplier(100, 0)).toBe(0);
    });
  });

  describe('tierLabel', () => {
    it('should return descriptive labels', () => {
      expect(tierLabel(ScoreTier.ELITE)).toContain('Elite');
      expect(tierLabel(ScoreTier.PENALIZED)).toContain('Penalized');
    });
  });
});
