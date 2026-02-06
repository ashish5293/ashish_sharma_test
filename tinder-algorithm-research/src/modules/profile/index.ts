/**
 * Profile Optimization Module
 *
 * Aggregates demographic, photo, and bio analyzers to provide
 * a comprehensive profile optimization assessment.
 */

export { DemographicAnalyzer, DemographicAnalysis } from './DemographicAnalyzer';
export { PhotoAnalyzer, PhotoAnalysis } from './PhotoAnalyzer';
export { BioAnalyzer, BioAnalysis } from './BioAnalyzer';

import { ProfileData, OptimizationRecommendation } from '../../models/types';
import { DemographicAnalyzer, DemographicAnalysis } from './DemographicAnalyzer';
import { PhotoAnalyzer, PhotoAnalysis } from './PhotoAnalyzer';
import { BioAnalyzer, BioAnalysis } from './BioAnalyzer';
import { clamp } from '../../utils/math';

export interface ProfileOptimizationReport {
  overallScore: number;
  demographicAnalysis: DemographicAnalysis;
  photoAnalysis: PhotoAnalysis;
  bioAnalysis: BioAnalysis;
  topRecommendations: OptimizationRecommendation[];
  summary: string;
}

export class ProfileOptimizer {
  private demographicAnalyzer = new DemographicAnalyzer();
  private photoAnalyzer = new PhotoAnalyzer();
  private bioAnalyzer = new BioAnalyzer();

  /**
   * Generate comprehensive profile optimization report
   */
  analyzeProfile(profile: ProfileData): ProfileOptimizationReport {
    const demographicAnalysis = this.demographicAnalyzer.analyze(
      profile.demographics,
      profile.verification,
      profile.lifestyle
    );

    const photoAnalysis = this.photoAnalyzer.analyze(profile.photos);
    const bioAnalysis = this.bioAnalyzer.analyze(profile.bio);

    // Weight: Photos 40%, Demographics 30%, Bio 30%
    const overallScore = clamp(
      Math.round(
        photoAnalysis.overallScore * 0.40 +
        demographicAnalysis.overallScore * 0.30 +
        bioAnalysis.overallScore * 0.30
      ),
      0,
      100
    );

    // Merge and sort all recommendations by expected impact
    const allRecs = [
      ...demographicAnalysis.recommendations,
      ...photoAnalysis.recommendations,
      ...bioAnalysis.recommendations,
    ].sort((a, b) => b.expectedImpact - a.expectedImpact);

    const topRecommendations = allRecs.slice(0, 10);

    const summary = this.generateSummary(
      overallScore,
      demographicAnalysis,
      photoAnalysis,
      bioAnalysis
    );

    return {
      overallScore,
      demographicAnalysis,
      photoAnalysis,
      bioAnalysis,
      topRecommendations,
      summary,
    };
  }

  private generateSummary(
    overall: number,
    demo: DemographicAnalysis,
    photo: PhotoAnalysis,
    bio: BioAnalysis
  ): string {
    const parts: string[] = [];

    parts.push(`Overall Profile Score: ${overall}/100`);
    parts.push(`  Demographics: ${demo.overallScore}/100`);
    parts.push(`  Photos: ${photo.overallScore}/100`);
    parts.push(`  Bio: ${bio.overallScore}/100`);

    if (overall >= 80) {
      parts.push('\nProfile is well-optimized. Focus on fine-tuning and maintaining consistency.');
    } else if (overall >= 60) {
      parts.push('\nProfile has a solid foundation but significant room for improvement.');
    } else if (overall >= 40) {
      parts.push('\nProfile needs substantial optimization to compete effectively.');
    } else {
      parts.push('\nProfile requires major overhaul. Multiple critical areas need attention.');
    }

    // Identify biggest weakness
    const weakest = Math.min(demo.overallScore, photo.overallScore, bio.overallScore);
    if (weakest === photo.overallScore) {
      parts.push('Priority area: Photo optimization is the most impactful improvement.');
    } else if (weakest === bio.overallScore) {
      parts.push('Priority area: Bio improvement will significantly boost engagement.');
    } else {
      parts.push('Priority area: Demographic profile completion will improve filtering and trust.');
    }

    return parts.join('\n');
  }
}
