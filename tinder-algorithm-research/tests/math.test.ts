import {
  clamp,
  lerp,
  inverseLerp,
  mapRange,
  weightedAverage,
  mean,
  standardDeviation,
  coefficientOfVariation,
  exponentialMovingAverage,
  proximityScore,
  calculateTrend,
  sigmoid,
  percentileRank,
  applyDecay,
  compositeWithDiminishing,
  pearsonCorrelation,
} from '../src/utils/math';

describe('Math Utilities', () => {
  describe('clamp', () => {
    it('should clamp values within range', () => {
      expect(clamp(5, 0, 10)).toBe(5);
      expect(clamp(-5, 0, 10)).toBe(0);
      expect(clamp(15, 0, 10)).toBe(10);
    });

    it('should handle edge cases', () => {
      expect(clamp(0, 0, 0)).toBe(0);
      expect(clamp(10, 10, 10)).toBe(10);
    });
  });

  describe('lerp', () => {
    it('should interpolate correctly', () => {
      expect(lerp(0, 10, 0.5)).toBe(5);
      expect(lerp(0, 10, 0)).toBe(0);
      expect(lerp(0, 10, 1)).toBe(10);
    });

    it('should clamp t parameter', () => {
      expect(lerp(0, 10, -1)).toBe(0);
      expect(lerp(0, 10, 2)).toBe(10);
    });
  });

  describe('inverseLerp', () => {
    it('should calculate inverse interpolation', () => {
      expect(inverseLerp(0, 10, 5)).toBe(0.5);
      expect(inverseLerp(0, 10, 0)).toBe(0);
      expect(inverseLerp(0, 10, 10)).toBe(1);
    });

    it('should handle equal bounds', () => {
      expect(inverseLerp(5, 5, 5)).toBe(0);
    });
  });

  describe('mapRange', () => {
    it('should map values between ranges', () => {
      expect(mapRange(5, 0, 10, 0, 100)).toBe(50);
      expect(mapRange(0, 0, 10, 0, 100)).toBe(0);
      expect(mapRange(10, 0, 10, 0, 100)).toBe(100);
    });
  });

  describe('weightedAverage', () => {
    it('should calculate weighted average', () => {
      expect(weightedAverage([80, 60], [0.5, 0.5])).toBe(70);
      expect(weightedAverage([100, 0], [1, 0])).toBe(100);
    });

    it('should throw on mismatched arrays', () => {
      expect(() => weightedAverage([1, 2], [1])).toThrow();
      expect(() => weightedAverage([], [])).toThrow();
    });
  });

  describe('mean', () => {
    it('should calculate mean', () => {
      expect(mean([1, 2, 3, 4, 5])).toBe(3);
      expect(mean([10])).toBe(10);
    });

    it('should return 0 for empty array', () => {
      expect(mean([])).toBe(0);
    });
  });

  describe('standardDeviation', () => {
    it('should calculate standard deviation', () => {
      const sd = standardDeviation([2, 4, 4, 4, 5, 5, 7, 9]);
      expect(sd).toBeCloseTo(2, 0);
    });

    it('should return 0 for single value', () => {
      expect(standardDeviation([5])).toBe(0);
    });
  });

  describe('coefficientOfVariation', () => {
    it('should calculate CV', () => {
      const cv = coefficientOfVariation([10, 10, 10]);
      expect(cv).toBe(0);
    });

    it('should return higher CV for more variable data', () => {
      const lowCV = coefficientOfVariation([9, 10, 11]);
      const highCV = coefficientOfVariation([1, 10, 20]);
      expect(highCV).toBeGreaterThan(lowCV);
    });
  });

  describe('proximityScore', () => {
    it('should score optimal value at 100', () => {
      const score = proximityScore(50, { min: 20, max: 80, optimal: 50 });
      expect(score).toBe(100);
    });

    it('should score min value lower than optimal', () => {
      const score = proximityScore(20, { min: 20, max: 80, optimal: 50 });
      expect(score).toBeLessThan(100);
      expect(score).toBeGreaterThanOrEqual(0);
    });

    it('should score values near optimal higher', () => {
      const nearOptimal = proximityScore(45, { min: 20, max: 80, optimal: 50 });
      const atBoundary = proximityScore(20, { min: 20, max: 80, optimal: 50 });
      expect(nearOptimal).toBeGreaterThan(atBoundary);
    });

    it('should penalize values outside range', () => {
      const outsideScore = proximityScore(0, { min: 20, max: 80, optimal: 50 });
      const insideScore = proximityScore(40, { min: 20, max: 80, optimal: 50 });
      expect(outsideScore).toBeLessThan(insideScore);
    });
  });

  describe('calculateTrend', () => {
    it('should detect increasing trend', () => {
      expect(calculateTrend([1, 2, 3, 4, 5])).toBeGreaterThan(0);
    });

    it('should detect decreasing trend', () => {
      expect(calculateTrend([5, 4, 3, 2, 1])).toBeLessThan(0);
    });

    it('should detect stable trend', () => {
      expect(calculateTrend([5, 5, 5, 5])).toBe(0);
    });

    it('should return 0 for insufficient data', () => {
      expect(calculateTrend([5])).toBe(0);
    });
  });

  describe('sigmoid', () => {
    it('should return ~0.5 at midpoint', () => {
      expect(sigmoid(0)).toBeCloseTo(0.5, 2);
    });

    it('should approach 1 for large positive values', () => {
      expect(sigmoid(10)).toBeGreaterThan(0.99);
    });

    it('should approach 0 for large negative values', () => {
      expect(sigmoid(-10)).toBeLessThan(0.01);
    });
  });

  describe('percentileRank', () => {
    it('should calculate percentile correctly', () => {
      const rank = percentileRank(50, [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
      expect(rank).toBeCloseTo(45, 0);
    });

    it('should return 50 for empty dataset', () => {
      expect(percentileRank(5, [])).toBe(50);
    });
  });

  describe('applyDecay', () => {
    it('should reduce value over time', () => {
      const decayed = applyDecay(100, 10, 0.1);
      expect(decayed).toBeLessThan(100);
      expect(decayed).toBeGreaterThan(0);
    });

    it('should not exceed max decay', () => {
      const decayed = applyDecay(100, 1000, 1, 0.5);
      expect(decayed).toBeGreaterThanOrEqual(50);
    });
  });

  describe('pearsonCorrelation', () => {
    it('should return 1 for perfect positive correlation', () => {
      expect(pearsonCorrelation([1, 2, 3], [2, 4, 6])).toBeCloseTo(1, 5);
    });

    it('should return -1 for perfect negative correlation', () => {
      expect(pearsonCorrelation([1, 2, 3], [6, 4, 2])).toBeCloseTo(-1, 5);
    });

    it('should return 0 for insufficient data', () => {
      expect(pearsonCorrelation([1], [2])).toBe(0);
    });
  });
});
