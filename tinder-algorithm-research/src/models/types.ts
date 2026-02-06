/**
 * Tinder Algorithm Optimization Research Framework
 * Core Type Definitions
 *
 * These types model the hypothesized internal scoring mechanisms,
 * optimization variables, and measurable outcomes used by Tinder's
 * recommendation and ranking system.
 */

// ─── Enums ───────────────────────────────────────────────────────────────────

export enum ScoreTier {
  ELITE = 'elite',
  HIGH = 'high',
  ABOVE_AVERAGE = 'above_average',
  AVERAGE = 'average',
  BELOW_AVERAGE = 'below_average',
  LOW = 'low',
  PENALIZED = 'penalized',
}

export enum BoostType {
  NEW_ACCOUNT = 'new_account',
  VERIFICATION = 'verification',
  PHOTO_UPLOAD = 'photo_upload',
  PROFILE_REFRESH = 'profile_refresh',
  ACTIVITY_INCREASE = 'activity_increase',
  TRAVEL_LOCATION = 'travel_location',
  POPULARITY_SPIKE = 'popularity_spike',
  PREMIUM_FEATURE = 'premium_feature',
}

export enum PenaltyType {
  MASS_SWIPING = 'mass_swiping',
  SPAM_MESSAGING = 'spam_messaging',
  FREQUENT_RESETS = 'frequent_resets',
  EXCESSIVE_EDITS = 'excessive_edits',
  LONG_INACTIVITY = 'long_inactivity',
  SUSPICIOUS_DEVICE = 'suspicious_device',
  HIGH_UNMATCH_RATE = 'high_unmatch_rate',
  HIGH_REPORT_RATE = 'high_report_rate',
}

export enum PhotoCategory {
  HEADSHOT = 'headshot',
  FULL_BODY = 'full_body',
  ACTIVITY = 'activity',
  TRAVEL = 'travel',
  SOCIAL = 'social',
  PROFESSIONAL = 'professional',
  CASUAL = 'casual',
  OUTDOOR = 'outdoor',
  PET = 'pet',
  HOBBY = 'hobby',
}

export enum SwipeDirection {
  LEFT = 'left',
  RIGHT = 'right',
  SUPER_LIKE = 'super_like',
}

export enum ExperimentStatus {
  PLANNED = 'planned',
  RUNNING = 'running',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  ANALYZED = 'analyzed',
}

export enum MetricTrend {
  INCREASING = 'increasing',
  DECREASING = 'decreasing',
  STABLE = 'stable',
  VOLATILE = 'volatile',
  INSUFFICIENT_DATA = 'insufficient_data',
}

// ─── Core Scoring Interfaces ─────────────────────────────────────────────────

export interface DesirabilityScore {
  overall: number;           // 0-1000 composite score
  tier: ScoreTier;
  components: DesirabilityComponents;
  confidence: number;        // 0-1 confidence in score accuracy
  lastUpdated: Date;
  trend: MetricTrend;
  history: ScoreSnapshot[];
}

export interface DesirabilityComponents {
  profileQuality: number;    // 0-100 profile completeness and quality
  photoScore: number;        // 0-100 photo attractiveness signals
  behaviorScore: number;     // 0-100 behavioral health
  engagementScore: number;   // 0-100 interaction success
  trustScore: number;        // 0-100 account credibility
  popularityScore: number;   // 0-100 incoming interest metrics
}

export interface ScoreSnapshot {
  timestamp: Date;
  score: number;
  tier: ScoreTier;
  trigger?: string;          // What caused the score change
}

// ─── Profile Model ───────────────────────────────────────────────────────────

export interface ProfileData {
  id: string;
  demographics: DemographicProfile;
  photos: PhotoProfile;
  bio: BioProfile;
  verification: VerificationStatus;
  lifestyle: LifestyleProfile;
  createdAt: Date;
  lastActive: Date;
}

export interface DemographicProfile {
  age: number;
  heightCm?: number;
  heightDisplayed: boolean;
  education?: string;
  educationDisplayed: boolean;
  profession?: string;
  professionDisplayed: boolean;
  city: string;
  gender: string;
  lookingFor: string[];
}

export interface PhotoProfile {
  photos: PhotoEntry[];
  totalCount: number;
  lastUpdated: Date;
  orderingStrategy: string;
}

export interface PhotoEntry {
  position: number;
  category: PhotoCategory;
  quality: PhotoQualityMetrics;
  uploadedAt: Date;
  isVerificationPhoto: boolean;
}

export interface PhotoQualityMetrics {
  resolution: number;        // Estimated quality 0-100
  lighting: number;          // 0-100
  clarity: number;           // 0-100
  facialVisibility: number;  // 0-100
  compositionScore: number;  // 0-100
  diversityContribution: number; // How much diversity this adds 0-100
  overallScore: number;      // Composite 0-100
}

export interface BioProfile {
  text: string;
  length: number;
  readabilityScore: number;  // 0-100 Flesch-Kincaid approximation
  sentimentScore: number;    // -1 to 1
  humorIndicators: number;   // 0-100
  hookStrength: number;      // 0-100 conversation starter potential
  spamLikelihood: number;    // 0-100 spam signal detection
  keywords: string[];
}

export interface VerificationStatus {
  isVerified: boolean;
  verifiedAt?: Date;
  linkedAccounts: string[];  // e.g., ['instagram', 'spotify']
  trustLevel: number;        // 0-100
}

export interface LifestyleProfile {
  interests: string[];
  tags: string[];
  anthems: boolean;
  topSpotifyArtists: boolean;
}

// ─── Behavioral Data ─────────────────────────────────────────────────────────

export interface BehavioralData {
  swiping: SwipingBehavior;
  usage: UsageBehavior;
  messaging: MessagingBehavior;
  profileEditing: ProfileEditingBehavior;
  trustSignals: TrustSignals;
}

export interface SwipingBehavior {
  totalSwipes: number;
  rightSwipes: number;
  leftSwipes: number;
  superLikes: number;
  rightSwipeRatio: number;    // 0-1
  averageSwipeSpeed: number;  // seconds per profile
  averageDwellTime: number;   // seconds spent viewing before swipe
  selectivenessScore: number; // 0-100
  selectivenessConsistency: number; // 0-100 how stable over time
  dailySwipeHistory: DailySwipeRecord[];
}

export interface DailySwipeRecord {
  date: Date;
  rightSwipes: number;
  leftSwipes: number;
  superLikes: number;
  totalViewed: number;
  matchesFromSwipes: number;
  averageDwellTime: number;
}

export interface UsageBehavior {
  dailyOpenCount: number;
  averageSessionDuration: number;    // minutes
  totalActiveDays: number;
  activityConsistencyScore: number;  // 0-100
  preferredTimeOfDay: TimeSlot[];
  longestInactivityGap: number;      // days
  bingeDetected: boolean;
  usagePattern: UsagePattern;
  dailyUsageHistory: DailyUsageRecord[];
}

export interface TimeSlot {
  hourStart: number;  // 0-23
  hourEnd: number;
  activityLevel: number; // 0-100
}

export interface UsagePattern {
  type: 'consistent' | 'binge' | 'sporadic' | 'declining' | 'growing';
  confidence: number;
  description: string;
}

export interface DailyUsageRecord {
  date: Date;
  sessionCount: number;
  totalMinutes: number;
  swipeCount: number;
  messagesSent: number;
  messagesReceived: number;
}

export interface MessagingBehavior {
  totalMessagesSent: number;
  totalMessagesReceived: number;
  averageFirstMessageDelay: number;  // minutes after match
  averageResponseLatency: number;    // minutes
  averageMessageLength: number;      // characters
  conversationDepth: number;         // average messages per match
  replyRate: number;                 // 0-1
  unmatchRate: number;               // 0-1
  matchRetentionDuration: number;    // average days
  messageOriginality: number;        // 0-100
  conversationHistory: ConversationMetrics[];
}

export interface ConversationMetrics {
  matchId: string;
  startDate: Date;
  messageCount: number;
  initiatedBy: 'self' | 'match';
  lastMessageDate: Date;
  isActive: boolean;
  sentimentProgression: number[];    // sentiment over time
  responseTimesMinutes: number[];
}

export interface ProfileEditingBehavior {
  totalEdits: number;
  photoReplacements: number;
  bioUpdates: number;
  demographicEdits: number;
  lastEditDate: Date;
  editFrequencyDays: number;         // average days between edits
  majorEditCount: number;            // substantial changes
  minorEditCount: number;            // small tweaks
  editHistory: ProfileEditRecord[];
}

export interface ProfileEditRecord {
  date: Date;
  editType: 'photo_add' | 'photo_remove' | 'photo_reorder' | 'bio_update' | 'demographic_change' | 'verification' | 'tag_update';
  magnitude: 'major' | 'minor';
  description: string;
  impactObserved?: string;
}

export interface TrustSignals {
  deviceConsistency: number;         // 0-100
  locationStability: number;         // 0-100
  vpnDetected: boolean;
  accountAge: number;                // days
  accountResets: number;
  verificationMaintained: boolean;
  reportCount: number;
  suspiciousActivityFlags: number;
}

// ─── Metrics & Outcomes ──────────────────────────────────────────────────────

export interface ExposureMetrics {
  estimatedStackAppearances: number;
  stackPositionEstimate: number;     // 1 = top of stack
  highValueExposureRate: number;     // 0-1
  geographicReach: number;           // estimated radius km
  dailyExposureHistory: DailyExposureRecord[];
}

export interface DailyExposureRecord {
  date: Date;
  estimatedViews: number;
  likesReceived: number;
  superLikesReceived: number;
  passesEstimated: number;
}

export interface MatchingMetrics {
  totalMatches: number;
  matchRate: number;                 // matches / right swipes
  incomingLikeRate: number;          // likes received / estimated views
  matchQualityScore: number;         // 0-100 average quality of matches
  matchConsistency: number;          // 0-100 stability over time
  dailyMatchHistory: DailyMatchRecord[];
}

export interface DailyMatchRecord {
  date: Date;
  newMatches: number;
  matchesFromOwnSwipes: number;
  matchesFromIncomingLikes: number;
  estimatedMatchQuality: number;
}

export interface EngagementMetrics {
  messageReplyRate: number;          // 0-1
  averageConversationLength: number; // messages
  matchRetentionRate: number;        // 0-1
  unmatchFrequency: number;          // unmatches per week
  conversationConversionRate: number; // conversations leading to exchange
}

export interface PerformanceSummary {
  exposure: ExposureMetrics;
  matching: MatchingMetrics;
  engagement: EngagementMetrics;
  desirability: DesirabilityScore;
  behavioral: BehavioralData;
  period: {
    start: Date;
    end: Date;
    durationDays: number;
  };
}

// ─── Experimental Framework ──────────────────────────────────────────────────

export interface Experiment {
  id: string;
  name: string;
  hypothesis: string;
  status: ExperimentStatus;
  variable: ExperimentVariable;
  control: ExperimentCondition;
  treatment: ExperimentCondition;
  metrics: string[];                  // which metrics to track
  startDate?: Date;
  endDate?: Date;
  results?: ExperimentResults;
}

export interface ExperimentVariable {
  name: string;
  category: 'profile' | 'behavioral' | 'messaging' | 'timing' | 'strategy';
  description: string;
}

export interface ExperimentCondition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

export interface ExperimentResults {
  controlMetrics: Record<string, number>;
  treatmentMetrics: Record<string, number>;
  significanceLevel: number;
  effectSize: number;
  conclusion: string;
  recommendations: string[];
}

// ─── Marketplace Dynamics ────────────────────────────────────────────────────

export interface MarketplaceDynamics {
  genderRatio: number;               // male:female ratio
  localUserDensity: number;          // users per km^2
  ageBracketCompetition: AgeBracketCompetition;
  seasonalTrends: SeasonalTrend[];
  regionalPreferences: RegionalPreference[];
}

export interface AgeBracketCompetition {
  bracket: string;                   // e.g., "25-30"
  maleCount: number;
  femaleCount: number;
  competitionIndex: number;          // 0-100 higher = more competitive
  averageMatchRate: number;          // estimated average for bracket
}

export interface SeasonalTrend {
  month: number;                     // 1-12
  activityMultiplier: number;        // 1.0 = baseline
  matchRateMultiplier: number;
  description: string;
}

export interface RegionalPreference {
  region: string;
  photoPreferences: string[];
  bioPreferences: string[];
  culturalFactors: string[];
  competitiveness: number;           // 0-100
}

// ─── Optimization Recommendations ────────────────────────────────────────────

export interface OptimizationRecommendation {
  id: string;
  category: 'profile' | 'behavior' | 'messaging' | 'timing' | 'strategy';
  priority: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  expectedImpact: number;            // 0-100
  effort: number;                    // 0-100
  rationale: string;
  actionItems: string[];
  relatedMetrics: string[];
  riskLevel: 'none' | 'low' | 'medium' | 'high';
}

export interface OptimizationPlan {
  profileId: string;
  generatedAt: Date;
  currentScore: DesirabilityScore;
  targetTier: ScoreTier;
  recommendations: OptimizationRecommendation[];
  estimatedTimeToTarget: number;     // days
  riskAssessment: string;
  longTermStrategy: string;
}

// ─── Weight Configuration ────────────────────────────────────────────────────

export interface AlgorithmWeights {
  profileQuality: number;
  photoAttractiveness: number;
  behavioralHealth: number;
  engagementSuccess: number;
  trustCredibility: number;
  popularitySignals: number;
  marketplaceAdjustment: number;
}

export interface ScoringConfig {
  weights: AlgorithmWeights;
  tierThresholds: Record<ScoreTier, number>;
  boostMultipliers: Record<BoostType, number>;
  penaltyFactors: Record<PenaltyType, number>;
  decayRate: number;                 // daily score decay if inactive
  recencyBias: number;               // weight given to recent data
}
