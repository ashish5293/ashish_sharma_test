/**
 * Input Validation Utilities
 *
 * Validate and sanitize input data before processing through
 * the research framework's analysis modules.
 */

import {
  ProfileData,
  BehavioralData,
  PhotoEntry,
  BioProfile,
  SwipingBehavior,
} from '../models/types';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validate a ProfileData object for completeness and sanity
 */
export function validateProfileData(profile: Partial<ProfileData>): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!profile.id) {
    errors.push('Profile ID is required');
  }

  if (!profile.demographics) {
    errors.push('Demographics data is required');
  } else {
    if (profile.demographics.age < 18 || profile.demographics.age > 100) {
      errors.push('Age must be between 18 and 100');
    }
    if (!profile.demographics.city) {
      warnings.push('City is not specified - marketplace analysis will be limited');
    }
  }

  if (!profile.photos) {
    warnings.push('No photo data provided - photo optimization analysis unavailable');
  } else {
    if (profile.photos.totalCount < 1) {
      errors.push('At least 1 photo is required');
    }
    if (profile.photos.totalCount < 3) {
      warnings.push('Fewer than 3 photos detected - strongly recommended to add more');
    }
  }

  if (!profile.bio) {
    warnings.push('No bio data provided - bio optimization analysis unavailable');
  } else {
    if (profile.bio.length === 0) {
      warnings.push('Bio is empty - completing bio is strongly recommended');
    }
    if (profile.bio.spamLikelihood > 70) {
      warnings.push('Bio appears to contain spam-like content');
    }
  }

  if (!profile.verification) {
    warnings.push('Verification status unknown');
  } else if (!profile.verification.isVerified) {
    warnings.push('Profile is not verified - verification strongly recommended');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validate behavioral data for completeness
 */
export function validateBehavioralData(data: Partial<BehavioralData>): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!data.swiping) {
    warnings.push('No swiping data provided');
  } else {
    if (data.swiping.totalSwipes < 10) {
      warnings.push('Very few swipes recorded - analysis may be unreliable');
    }
    if (data.swiping.rightSwipeRatio > 0.9) {
      warnings.push('Right swipe ratio extremely high - likely triggering algorithm penalty');
    }
    if (data.swiping.rightSwipeRatio < 0.05) {
      warnings.push('Right swipe ratio extremely low - may limit exposure');
    }
  }

  if (!data.usage) {
    warnings.push('No usage data provided');
  } else {
    if (data.usage.totalActiveDays < 3) {
      warnings.push('Very few active days - trends may be unreliable');
    }
  }

  if (!data.messaging) {
    warnings.push('No messaging data provided');
  }

  if (!data.trustSignals) {
    warnings.push('No trust signal data provided');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validate a photo entry
 */
export function validatePhotoEntry(photo: Partial<PhotoEntry>): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (photo.position === undefined || photo.position < 0) {
    errors.push('Photo position must be a non-negative number');
  }

  if (!photo.category) {
    warnings.push('Photo category not specified');
  }

  if (photo.quality) {
    const metrics = photo.quality;
    const fields = ['resolution', 'lighting', 'clarity', 'facialVisibility', 'compositionScore'];
    for (const field of fields) {
      const value = metrics[field as keyof typeof metrics] as number;
      if (value < 0 || value > 100) {
        errors.push(`Photo quality metric '${field}' must be between 0 and 100`);
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validate bio profile data
 */
export function validateBioProfile(bio: Partial<BioProfile>): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (bio.text !== undefined) {
    if (bio.text.length > 500) {
      warnings.push('Bio exceeds typical character limit');
    }
    if (bio.sentimentScore !== undefined && (bio.sentimentScore < -1 || bio.sentimentScore > 1)) {
      errors.push('Sentiment score must be between -1 and 1');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validate swiping behavior data
 */
export function validateSwipingBehavior(swiping: Partial<SwipingBehavior>): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (swiping.totalSwipes !== undefined && swiping.totalSwipes < 0) {
    errors.push('Total swipes cannot be negative');
  }

  if (swiping.rightSwipeRatio !== undefined) {
    if (swiping.rightSwipeRatio < 0 || swiping.rightSwipeRatio > 1) {
      errors.push('Right swipe ratio must be between 0 and 1');
    }
  }

  if (swiping.rightSwipes !== undefined && swiping.leftSwipes !== undefined) {
    const total = swiping.rightSwipes + swiping.leftSwipes + (swiping.superLikes || 0);
    if (swiping.totalSwipes !== undefined && total !== swiping.totalSwipes) {
      warnings.push('Total swipes does not match sum of right + left + super likes');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}
