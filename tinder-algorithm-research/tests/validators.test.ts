import {
  validateProfileData,
  validateBehavioralData,
  validatePhotoEntry,
  validateBioProfile,
  validateSwipingBehavior,
} from '../src/utils/validators';
import { PhotoCategory } from '../src/models/types';

describe('Validators', () => {
  describe('validateProfileData', () => {
    it('should pass for valid profile', () => {
      const result = validateProfileData({
        id: 'test-1',
        demographics: {
          age: 28,
          city: 'New York',
          gender: 'male',
          lookingFor: ['women'],
          heightDisplayed: false,
          educationDisplayed: false,
          professionDisplayed: false,
        },
        photos: {
          photos: [],
          totalCount: 5,
          lastUpdated: new Date(),
          orderingStrategy: 'manual',
        },
        bio: {
          text: 'Hello world',
          length: 11,
          readabilityScore: 70,
          sentimentScore: 0.3,
          humorIndicators: 50,
          hookStrength: 60,
          spamLikelihood: 5,
          keywords: ['hello'],
        },
        verification: {
          isVerified: true,
          linkedAccounts: ['instagram'],
          trustLevel: 80,
        },
      });
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should fail for missing ID', () => {
      const result = validateProfileData({
        demographics: {
          age: 28,
          city: 'NYC',
          gender: 'male',
          lookingFor: [],
          heightDisplayed: false,
          educationDisplayed: false,
          professionDisplayed: false,
        },
      });
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Profile ID is required');
    });

    it('should fail for invalid age', () => {
      const result = validateProfileData({
        id: 'test',
        demographics: {
          age: 15,
          city: 'NYC',
          gender: 'male',
          lookingFor: [],
          heightDisplayed: false,
          educationDisplayed: false,
          professionDisplayed: false,
        },
      });
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.includes('Age'))).toBe(true);
    });

    it('should warn for missing verification', () => {
      const result = validateProfileData({
        id: 'test',
        demographics: {
          age: 28,
          city: 'NYC',
          gender: 'male',
          lookingFor: [],
          heightDisplayed: false,
          educationDisplayed: false,
          professionDisplayed: false,
        },
      });
      expect(result.warnings.some(w => w.includes('erification'))).toBe(true);
    });

    it('should warn for few photos', () => {
      const result = validateProfileData({
        id: 'test',
        demographics: {
          age: 28,
          city: 'NYC',
          gender: 'male',
          lookingFor: [],
          heightDisplayed: false,
          educationDisplayed: false,
          professionDisplayed: false,
        },
        photos: {
          photos: [],
          totalCount: 2,
          lastUpdated: new Date(),
          orderingStrategy: 'manual',
        },
      });
      expect(result.warnings.some(w => w.includes('3 photos'))).toBe(true);
    });
  });

  describe('validateBehavioralData', () => {
    it('should warn for missing swiping data', () => {
      const result = validateBehavioralData({});
      expect(result.warnings.some(w => w.includes('swiping'))).toBe(true);
    });

    it('should warn for very high right swipe ratio', () => {
      const result = validateBehavioralData({
        swiping: {
          totalSwipes: 100,
          rightSwipes: 95,
          leftSwipes: 5,
          superLikes: 0,
          rightSwipeRatio: 0.95,
          averageSwipeSpeed: 3,
          averageDwellTime: 4,
          selectivenessScore: 10,
          selectivenessConsistency: 50,
          dailySwipeHistory: [],
        },
      });
      expect(result.warnings.some(w => w.includes('extremely high'))).toBe(true);
    });
  });

  describe('validatePhotoEntry', () => {
    it('should pass for valid photo', () => {
      const result = validatePhotoEntry({
        position: 0,
        category: PhotoCategory.HEADSHOT,
        quality: {
          resolution: 80,
          lighting: 75,
          clarity: 85,
          facialVisibility: 90,
          compositionScore: 70,
          diversityContribution: 30,
          overallScore: 78,
        },
      });
      expect(result.isValid).toBe(true);
    });

    it('should fail for out-of-range quality metrics', () => {
      const result = validatePhotoEntry({
        position: 0,
        quality: {
          resolution: 150,
          lighting: 75,
          clarity: 85,
          facialVisibility: 90,
          compositionScore: 70,
          diversityContribution: 30,
          overallScore: 78,
        },
      });
      expect(result.isValid).toBe(false);
    });
  });

  describe('validateSwipingBehavior', () => {
    it('should fail for negative total swipes', () => {
      const result = validateSwipingBehavior({ totalSwipes: -10 });
      expect(result.isValid).toBe(false);
    });

    it('should fail for out-of-range ratio', () => {
      const result = validateSwipingBehavior({ rightSwipeRatio: 1.5 });
      expect(result.isValid).toBe(false);
    });

    it('should warn on mismatched totals', () => {
      const result = validateSwipingBehavior({
        totalSwipes: 100,
        rightSwipes: 30,
        leftSwipes: 50,
        superLikes: 5,
      });
      expect(result.warnings.some(w => w.includes('does not match'))).toBe(true);
    });
  });
});
