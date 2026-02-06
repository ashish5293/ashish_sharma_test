/**
 * Default Configuration Values
 *
 * These represent hypothesized weights and thresholds based on
 * reverse-engineering research of Tinder's ranking algorithm.
 */

import {
  AlgorithmWeights,
  ScoringConfig,
  ScoreTier,
  BoostType,
  PenaltyType,
} from '../models/types';

// ─── Default Algorithm Weights ───────────────────────────────────────────────
// These weights represent the hypothesized relative importance of each
// scoring component in Tinder's desirability calculation.

export const DEFAULT_ALGORITHM_WEIGHTS: AlgorithmWeights = {
  profileQuality: 0.15,       // Profile completeness and presentation
  photoAttractiveness: 0.25,  // Photo quality and diversity signals
  behavioralHealth: 0.15,     // Swiping patterns and usage habits
  engagementSuccess: 0.20,    // Match rate and conversation quality
  trustCredibility: 0.10,     // Verification, consistency, account age
  popularitySignals: 0.10,    // Incoming likes, dwell time, super-likes
  marketplaceAdjustment: 0.05, // Supply/demand position correction
};

// ─── Score Tier Thresholds ───────────────────────────────────────────────────
// Composite score ranges for each desirability tier (0-1000 scale)

export const DEFAULT_TIER_THRESHOLDS: Record<ScoreTier, number> = {
  [ScoreTier.ELITE]: 850,
  [ScoreTier.HIGH]: 700,
  [ScoreTier.ABOVE_AVERAGE]: 550,
  [ScoreTier.AVERAGE]: 400,
  [ScoreTier.BELOW_AVERAGE]: 250,
  [ScoreTier.LOW]: 100,
  [ScoreTier.PENALIZED]: 0,
};

// ─── Boost Multipliers ──────────────────────────────────────────────────────
// Temporary score multipliers applied when boost triggers are detected

export const DEFAULT_BOOST_MULTIPLIERS: Record<BoostType, number> = {
  [BoostType.NEW_ACCOUNT]: 2.5,          // Massive initial boost for new accounts
  [BoostType.VERIFICATION]: 1.3,          // Moderate boost for completing verification
  [BoostType.PHOTO_UPLOAD]: 1.2,          // Mild boost for new high-quality photos
  [BoostType.PROFILE_REFRESH]: 1.4,       // Significant boost for major profile overhaul
  [BoostType.ACTIVITY_INCREASE]: 1.15,    // Slight boost for returning to consistent use
  [BoostType.TRAVEL_LOCATION]: 1.5,       // Strong boost in new geographic area (Passport)
  [BoostType.POPULARITY_SPIKE]: 1.3,      // Moderate boost from sudden high interest
  [BoostType.PREMIUM_FEATURE]: 1.2,       // Mild boost from premium feature engagement
};

// ─── Penalty Factors ─────────────────────────────────────────────────────────
// Score reduction multipliers applied when penalty triggers are detected

export const DEFAULT_PENALTY_FACTORS: Record<PenaltyType, number> = {
  [PenaltyType.MASS_SWIPING]: 0.6,        // Heavy penalty for swiping right on everyone
  [PenaltyType.SPAM_MESSAGING]: 0.5,       // Severe penalty for spam-like messages
  [PenaltyType.FREQUENT_RESETS]: 0.4,      // Severe penalty for repeated account resets
  [PenaltyType.EXCESSIVE_EDITS]: 0.85,     // Mild penalty for too many profile changes
  [PenaltyType.LONG_INACTIVITY]: 0.7,      // Moderate penalty for extended absence
  [PenaltyType.SUSPICIOUS_DEVICE]: 0.5,    // Severe penalty for device anomalies
  [PenaltyType.HIGH_UNMATCH_RATE]: 0.65,   // Moderate-heavy penalty for frequent unmatches
  [PenaltyType.HIGH_REPORT_RATE]: 0.3,     // Very severe penalty for being reported
};

// ─── Scoring Configuration ───────────────────────────────────────────────────

export const DEFAULT_SCORING_CONFIG: ScoringConfig = {
  weights: DEFAULT_ALGORITHM_WEIGHTS,
  tierThresholds: DEFAULT_TIER_THRESHOLDS,
  boostMultipliers: DEFAULT_BOOST_MULTIPLIERS,
  penaltyFactors: DEFAULT_PENALTY_FACTORS,
  decayRate: 0.005,           // 0.5% daily score decay when inactive
  recencyBias: 0.7,           // 70% weight to last 7 days of data
};

// ─── Optimal Ranges ──────────────────────────────────────────────────────────
// Research-derived optimal ranges for key behavioral variables

export const OPTIMAL_RANGES = {
  swiping: {
    rightSwipeRatio: { min: 0.20, max: 0.50, optimal: 0.35 },
    dailySwipes: { min: 20, max: 100, optimal: 50 },
    dwellTimeSeconds: { min: 2, max: 8, optimal: 4 },
    swipeSpeedSeconds: { min: 1.5, max: 5, optimal: 3 },
  },
  usage: {
    dailySessions: { min: 2, max: 6, optimal: 3 },
    sessionMinutes: { min: 5, max: 20, optimal: 10 },
    peakHours: [19, 20, 21, 22], // 7pm-10pm typical peak
    consistencyThresholdDays: 5, // Active at least 5 of 7 days
  },
  photos: {
    count: { min: 3, max: 9, optimal: 6 },
    soloRatio: { min: 0.5, max: 0.8, optimal: 0.67 },
    activityPhotos: { min: 1, max: 3, optimal: 2 },
    refreshIntervalDays: { min: 14, max: 45, optimal: 30 },
  },
  messaging: {
    firstMessageDelayMinutes: { min: 5, max: 120, optimal: 30 },
    responseLatencyMinutes: { min: 10, max: 360, optimal: 60 },
    messageLength: { min: 20, max: 200, optimal: 80 },
    conversationDepth: { min: 4, max: 20, optimal: 10 },
  },
  bio: {
    length: { min: 50, max: 300, optimal: 150 },
    readabilityTarget: 70, // Flesch-Kincaid score
    sentimentTarget: 0.3,  // Mildly positive
  },
  profileEditing: {
    majorEditIntervalDays: { min: 14, max: 60, optimal: 30 },
    minorEditIntervalDays: { min: 7, max: 30, optimal: 14 },
    maxEditsPerWeek: 3,
  },
};

// ─── New Account Boost Timeline ──────────────────────────────────────────────

export const NEW_ACCOUNT_BOOST_TIMELINE = {
  phase1: {
    name: 'Initial Surge',
    durationDays: 3,
    multiplier: 2.5,
    description: 'Maximum visibility for new profiles',
  },
  phase2: {
    name: 'Elevated Exposure',
    durationDays: 7,
    multiplier: 1.8,
    description: 'Still above-normal exposure while calibrating',
  },
  phase3: {
    name: 'Calibration Period',
    durationDays: 14,
    multiplier: 1.3,
    description: 'Algorithm is settling on your tier',
  },
  phase4: {
    name: 'Steady State',
    durationDays: -1, // indefinite
    multiplier: 1.0,
    description: 'Normal algorithmic placement based on score',
  },
};

// ─── Elo/Desirability Decay Constants ────────────────────────────────────────

export const DECAY_CONSTANTS = {
  inactivityThresholdHours: 24,
  dailyDecayRate: 0.005,
  weeklyDecayMax: 0.03,
  recoveryRatePerSession: 0.01,
  maxDecayCap: 0.15, // Maximum total decay from inactivity
};

// ─── Seasonal Adjustment Defaults ────────────────────────────────────────────

export const SEASONAL_DEFAULTS = [
  { month: 1, activityMultiplier: 1.3, matchRateMultiplier: 1.2, description: 'New Year - high signup and activity' },
  { month: 2, activityMultiplier: 1.4, matchRateMultiplier: 1.1, description: 'Valentine\'s season - peak interest' },
  { month: 3, activityMultiplier: 1.1, matchRateMultiplier: 1.0, description: 'Spring - moderate activity' },
  { month: 4, activityMultiplier: 1.0, matchRateMultiplier: 1.0, description: 'Spring - baseline' },
  { month: 5, activityMultiplier: 1.05, matchRateMultiplier: 1.05, description: 'Late spring - slightly above baseline' },
  { month: 6, activityMultiplier: 1.15, matchRateMultiplier: 1.1, description: 'Summer beginning - increased activity' },
  { month: 7, activityMultiplier: 1.1, matchRateMultiplier: 1.05, description: 'Mid-summer - travel season' },
  { month: 8, activityMultiplier: 1.05, matchRateMultiplier: 1.0, description: 'Late summer - return to baseline' },
  { month: 9, activityMultiplier: 1.15, matchRateMultiplier: 1.1, description: 'Back to school/routine - cuffing season begins' },
  { month: 10, activityMultiplier: 1.2, matchRateMultiplier: 1.15, description: 'Cuffing season - increased matching intent' },
  { month: 11, activityMultiplier: 1.1, matchRateMultiplier: 1.05, description: 'Pre-holiday activity' },
  { month: 12, activityMultiplier: 1.25, matchRateMultiplier: 1.15, description: 'Holiday season and New Year prep' },
];
