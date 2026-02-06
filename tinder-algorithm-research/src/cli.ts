/**
 * CLI Entry Point
 *
 * Command-line interface for running analyses, viewing reports,
 * and managing experiments.
 */

import {
  TinderAlgorithmResearchFramework,
  ProfileData,
  BehavioralData,
  ExposureMetrics,
  MatchingMetrics,
  EngagementMetrics,
  MarketplaceDynamics,
  PhotoCategory,
  ScoreTier,
} from './index';

/**
 * Generate sample data for demonstration purposes
 */
function generateSampleData() {
  const now = new Date();
  const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  const profile: ProfileData = {
    id: 'sample-001',
    demographics: {
      age: 28,
      heightCm: 180,
      heightDisplayed: true,
      education: 'Bachelor\'s in Computer Science',
      educationDisplayed: true,
      profession: 'Software Engineer',
      professionDisplayed: true,
      city: 'New York',
      gender: 'male',
      lookingFor: ['women'],
    },
    photos: {
      photos: [
        {
          position: 0,
          category: PhotoCategory.HEADSHOT,
          quality: { resolution: 85, lighting: 80, clarity: 90, facialVisibility: 95, compositionScore: 75, diversityContribution: 30, overallScore: 82 },
          uploadedAt: daysAgo(15),
          isVerificationPhoto: false,
        },
        {
          position: 1,
          category: PhotoCategory.FULL_BODY,
          quality: { resolution: 75, lighting: 70, clarity: 80, facialVisibility: 70, compositionScore: 65, diversityContribution: 40, overallScore: 70 },
          uploadedAt: daysAgo(30),
          isVerificationPhoto: false,
        },
        {
          position: 2,
          category: PhotoCategory.ACTIVITY,
          quality: { resolution: 70, lighting: 75, clarity: 70, facialVisibility: 50, compositionScore: 70, diversityContribution: 50, overallScore: 65 },
          uploadedAt: daysAgo(45),
          isVerificationPhoto: false,
        },
        {
          position: 3,
          category: PhotoCategory.TRAVEL,
          quality: { resolution: 80, lighting: 85, clarity: 75, facialVisibility: 60, compositionScore: 80, diversityContribution: 45, overallScore: 72 },
          uploadedAt: daysAgo(60),
          isVerificationPhoto: false,
        },
        {
          position: 4,
          category: PhotoCategory.SOCIAL,
          quality: { resolution: 65, lighting: 60, clarity: 65, facialVisibility: 40, compositionScore: 55, diversityContribution: 35, overallScore: 55 },
          uploadedAt: daysAgo(90),
          isVerificationPhoto: false,
        },
      ],
      totalCount: 5,
      lastUpdated: daysAgo(15),
      orderingStrategy: 'manual',
    },
    bio: {
      text: 'Software engineer who somehow still has time to cook Italian food from scratch. Currently debating whether my cat or my sourdough starter is more high-maintenance. Tell me your best travel story?',
      length: 192,
      readabilityScore: 72,
      sentimentScore: 0.35,
      humorIndicators: 65,
      hookStrength: 75,
      spamLikelihood: 5,
      keywords: ['software engineer', 'cook', 'Italian food', 'cat', 'sourdough', 'travel'],
    },
    verification: {
      isVerified: true,
      verifiedAt: daysAgo(90),
      linkedAccounts: ['instagram', 'spotify'],
      trustLevel: 80,
    },
    lifestyle: {
      interests: ['cooking', 'hiking', 'photography', 'travel', 'music'],
      tags: ['foodie', 'dog person', 'gym rat'],
      anthems: true,
      topSpotifyArtists: true,
    },
    createdAt: daysAgo(120),
    lastActive: daysAgo(0),
  };

  const behavior: BehavioralData = {
    swiping: {
      totalSwipes: 2500,
      rightSwipes: 875,
      leftSwipes: 1575,
      superLikes: 50,
      rightSwipeRatio: 0.35,
      averageSwipeSpeed: 3.2,
      averageDwellTime: 4.5,
      selectivenessScore: 72,
      selectivenessConsistency: 75,
      dailySwipeHistory: Array.from({ length: 30 }, (_, i) => ({
        date: daysAgo(29 - i),
        rightSwipes: 25 + Math.round(Math.random() * 15),
        leftSwipes: 50 + Math.round(Math.random() * 20),
        superLikes: Math.round(Math.random() * 2),
        totalViewed: 80 + Math.round(Math.random() * 30),
        matchesFromSwipes: 2 + Math.round(Math.random() * 3),
        averageDwellTime: 3.5 + Math.random() * 2,
      })),
    },
    usage: {
      dailyOpenCount: 3,
      averageSessionDuration: 12,
      totalActiveDays: 110,
      activityConsistencyScore: 78,
      preferredTimeOfDay: [
        { hourStart: 8, hourEnd: 9, activityLevel: 30 },
        { hourStart: 12, hourEnd: 13, activityLevel: 20 },
        { hourStart: 19, hourEnd: 22, activityLevel: 80 },
      ],
      longestInactivityGap: 3,
      bingeDetected: false,
      usagePattern: { type: 'consistent', confidence: 0.85, description: 'Consistent daily usage' },
      dailyUsageHistory: Array.from({ length: 30 }, (_, i) => ({
        date: daysAgo(29 - i),
        sessionCount: 2 + Math.round(Math.random() * 2),
        totalMinutes: 25 + Math.round(Math.random() * 15),
        swipeCount: 70 + Math.round(Math.random() * 40),
        messagesSent: 3 + Math.round(Math.random() * 5),
        messagesReceived: 2 + Math.round(Math.random() * 4),
      })),
    },
    messaging: {
      totalMessagesSent: 450,
      totalMessagesReceived: 280,
      averageFirstMessageDelay: 45,
      averageResponseLatency: 90,
      averageMessageLength: 75,
      conversationDepth: 8.5,
      replyRate: 0.55,
      unmatchRate: 0.12,
      matchRetentionDuration: 10,
      messageOriginality: 70,
      conversationHistory: Array.from({ length: 20 }, (_, i) => ({
        matchId: `match-${i}`,
        startDate: daysAgo(Math.round(Math.random() * 30)),
        messageCount: 5 + Math.round(Math.random() * 15),
        initiatedBy: Math.random() > 0.4 ? 'self' as const : 'match' as const,
        lastMessageDate: daysAgo(Math.round(Math.random() * 10)),
        isActive: Math.random() > 0.4,
        sentimentProgression: [0.2, 0.3, 0.4, 0.35],
        responseTimesMinutes: [30, 60, 45, 90],
      })),
    },
    profileEditing: {
      totalEdits: 8,
      photoReplacements: 3,
      bioUpdates: 2,
      demographicEdits: 1,
      lastEditDate: daysAgo(15),
      editFrequencyDays: 15,
      majorEditCount: 3,
      minorEditCount: 5,
      editHistory: [
        { date: daysAgo(15), editType: 'photo_add', magnitude: 'major', description: 'Added new headshot' },
        { date: daysAgo(30), editType: 'bio_update', magnitude: 'minor', description: 'Refined bio wording' },
        { date: daysAgo(45), editType: 'photo_reorder', magnitude: 'minor', description: 'Reordered photos' },
        { date: daysAgo(60), editType: 'photo_add', magnitude: 'major', description: 'Added travel photo' },
        { date: daysAgo(75), editType: 'bio_update', magnitude: 'major', description: 'Complete bio rewrite' },
        { date: daysAgo(90), editType: 'verification', magnitude: 'major', description: 'Completed verification' },
      ],
    },
    trustSignals: {
      deviceConsistency: 95,
      locationStability: 90,
      vpnDetected: false,
      accountAge: 120,
      accountResets: 0,
      verificationMaintained: true,
      reportCount: 0,
      suspiciousActivityFlags: 0,
    },
  };

  const exposure: ExposureMetrics = {
    estimatedStackAppearances: 5000,
    stackPositionEstimate: 35,
    highValueExposureRate: 0.3,
    geographicReach: 15,
    dailyExposureHistory: Array.from({ length: 30 }, (_, i) => ({
      date: daysAgo(29 - i),
      estimatedViews: 150 + Math.round(Math.random() * 50),
      likesReceived: 8 + Math.round(Math.random() * 6),
      superLikesReceived: Math.round(Math.random()),
      passesEstimated: 120 + Math.round(Math.random() * 40),
    })),
  };

  const matching: MatchingMetrics = {
    totalMatches: 85,
    matchRate: 0.097,
    incomingLikeRate: 0.07,
    matchQualityScore: 65,
    matchConsistency: 70,
    dailyMatchHistory: Array.from({ length: 30 }, (_, i) => ({
      date: daysAgo(29 - i),
      newMatches: 2 + Math.round(Math.random() * 3),
      matchesFromOwnSwipes: 1 + Math.round(Math.random() * 2),
      matchesFromIncomingLikes: Math.round(Math.random() * 2),
      estimatedMatchQuality: 60 + Math.round(Math.random() * 20),
    })),
  };

  const engagement: EngagementMetrics = {
    messageReplyRate: 0.55,
    averageConversationLength: 8.5,
    matchRetentionRate: 0.75,
    unmatchFrequency: 0.8,
    conversationConversionRate: 0.15,
  };

  const marketplace: MarketplaceDynamics = {
    genderRatio: 1.4,
    localUserDensity: 85,
    ageBracketCompetition: {
      bracket: '25-30',
      maleCount: 850,
      femaleCount: 620,
      competitionIndex: 65,
      averageMatchRate: 0.08,
    },
    seasonalTrends: [
      { month: 1, activityMultiplier: 1.3, matchRateMultiplier: 1.2, description: 'New Year peak' },
      { month: 2, activityMultiplier: 1.4, matchRateMultiplier: 1.1, description: 'Valentine\'s season' },
      { month: 3, activityMultiplier: 1.1, matchRateMultiplier: 1.0, description: 'Spring' },
      { month: 4, activityMultiplier: 1.0, matchRateMultiplier: 1.0, description: 'Baseline' },
      { month: 5, activityMultiplier: 1.05, matchRateMultiplier: 1.05, description: 'Late spring' },
      { month: 6, activityMultiplier: 1.15, matchRateMultiplier: 1.1, description: 'Summer start' },
      { month: 7, activityMultiplier: 1.1, matchRateMultiplier: 1.05, description: 'Mid-summer' },
      { month: 8, activityMultiplier: 1.05, matchRateMultiplier: 1.0, description: 'Late summer' },
      { month: 9, activityMultiplier: 1.15, matchRateMultiplier: 1.1, description: 'Cuffing season' },
      { month: 10, activityMultiplier: 1.2, matchRateMultiplier: 1.15, description: 'Peak cuffing' },
      { month: 11, activityMultiplier: 1.1, matchRateMultiplier: 1.05, description: 'Pre-holiday' },
      { month: 12, activityMultiplier: 1.25, matchRateMultiplier: 1.15, description: 'Holiday season' },
    ],
    regionalPreferences: [
      {
        region: 'New York',
        photoPreferences: ['urban lifestyle', 'rooftop scenes', 'cultural activities'],
        bioPreferences: ['witty humor', 'career mention', 'cultural references'],
        culturalFactors: ['fast-paced dating culture', 'high standards for presentation', 'career-oriented'],
        competitiveness: 80,
      },
    ],
  };

  return { profile, behavior, exposure, matching, engagement, marketplace };
}

/**
 * Main CLI execution
 */
function main(): void {
  const args = process.argv.slice(2);
  const framework = new TinderAlgorithmResearchFramework();

  console.log('');
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║  Tinder Algorithm Optimization Research Framework v1.0     ║');
  console.log('║  Male Profile Optimization                                 ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');
  console.log('');

  if (args.includes('--help')) {
    console.log('Usage:');
    console.log('  npm run analyze          Run comprehensive analysis with sample data');
    console.log('  npm run analyze -- --report    Generate full report');
    console.log('  npm run analyze -- --simulate  Run simulation with sample data');
    console.log('  npm run analyze -- --experiments  List experiment templates');
    console.log('');
    return;
  }

  if (args.includes('--experiments')) {
    const templates = framework.getExperimentTemplates();
    console.log('── Available Experiment Templates ──────────────────────────');
    for (const template of templates) {
      console.log(`\n  ${template.name}`);
      console.log(`  Hypothesis: ${template.hypothesis}`);
      console.log(`  Variable: ${template.variable.name} (${template.variable.category})`);
      console.log(`  Min Duration: ${template.minimumDurationDays} days`);
      console.log(`  Metrics: ${template.metricsToTrack.join(', ')}`);
    }
    console.log('');
    return;
  }

  // Run analysis with sample data
  console.log('Running comprehensive analysis with sample data...');
  console.log('');

  const { profile, behavior, exposure, matching, engagement, marketplace } = generateSampleData();

  const report = framework.runComprehensiveAnalysis(
    profile, behavior, exposure, matching, engagement, marketplace
  );

  // Display executive summary
  console.log(report.executiveSummary);

  if (args.includes('--report')) {
    // Display detailed strategy
    console.log('');
    console.log('── LONG-TERM STRATEGY ─────────────────────────────────────────');
    console.log(`Current Tier: ${report.strategyReport.currentTier}`);
    console.log(`Target Tier: ${report.strategyReport.targetTier}`);
    console.log('');

    for (const phase of report.strategyReport.strategy) {
      console.log(`Phase ${phase.phase}: ${phase.name} (${phase.durationWeeks > 0 ? phase.durationWeeks + ' weeks' : 'ongoing'})`);
      console.log(`  Focus: ${phase.focus}`);
      for (const action of phase.actions.slice(0, 5)) {
        console.log(`  - ${action}`);
      }
      console.log('');
    }

    console.log('── DAILY HABITS ───────────────────────────────────────────────');
    for (const habit of report.strategyReport.dailyHabits) {
      console.log(`  ${habit.priority}. ${habit.habit} [${habit.timeEstimate}]`);
      console.log(`     ${habit.details}`);
    }
    console.log('');

    console.log('── PENALTY AVOIDANCE ──────────────────────────────────────────');
    for (const item of report.strategyReport.avoidanceList) {
      console.log(`  [${item.risk}] ${item.behavior}`);
      console.log(`    Threshold: ${item.threshold}`);
      console.log(`    Consequence: ${item.consequence}`);
    }
    console.log('');

    console.log('── META INSIGHTS ──────────────────────────────────────────────');
    for (const insight of report.strategyReport.metaInsights) {
      console.log(`  • ${insight}`);
    }
    console.log('');
  }

  // Validation warnings
  if (report.validationWarnings.length > 0) {
    console.log('── VALIDATION WARNINGS ────────────────────────────────────────');
    for (const warning of report.validationWarnings) {
      console.log(`  ⚠ ${warning}`);
    }
    console.log('');
  }

  console.log('Analysis complete.');
}

main();
