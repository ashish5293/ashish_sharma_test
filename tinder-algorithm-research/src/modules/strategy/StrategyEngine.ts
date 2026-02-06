/**
 * Long-Term Optimization Strategy Engine
 *
 * Synthesizes analysis from all modules into a comprehensive,
 * actionable long-term strategy for sustained ranking growth.
 *
 * Strategic Goals:
 * - Sustained ranking credibility
 * - Stable desirability tier placement
 * - Continuous engagement success
 * - Avoidance of algorithmic penalties
 */

import {
  ProfileData,
  BehavioralData,
  DesirabilityScore,
  ScoreTier,
  OptimizationPlan,
  OptimizationRecommendation,
  BoostType,
  PenaltyType,
} from '../../models/types';
import { DEFAULT_SCORING_CONFIG, NEW_ACCOUNT_BOOST_TIMELINE, OPTIMAL_RANGES } from '../../config/defaults';
import { clamp } from '../../utils/math';
import { determineTier, tierLabel } from '../../utils/scoring';

export interface StrategyReport {
  currentTier: ScoreTier;
  targetTier: ScoreTier;
  strategy: StrategyPhase[];
  dailyHabits: DailyHabit[];
  weeklyActions: WeeklyAction[];
  monthlyReview: MonthlyReviewItem[];
  avoidanceList: AvoidanceItem[];
  timeline: StrategyTimeline;
  metaInsights: string[];
}

export interface StrategyPhase {
  phase: number;
  name: string;
  durationWeeks: number;
  focus: string;
  actions: string[];
  expectedOutcome: string;
  milestones: string[];
}

export interface DailyHabit {
  priority: number;
  habit: string;
  timeEstimate: string;
  impact: string;
  details: string;
}

export interface WeeklyAction {
  action: string;
  dayOfWeek?: string;
  impact: string;
  details: string;
}

export interface MonthlyReviewItem {
  metric: string;
  target: string;
  evaluationMethod: string;
}

export interface AvoidanceItem {
  behavior: string;
  risk: string;
  consequence: string;
  threshold: string;
}

export interface StrategyTimeline {
  estimatedWeeksToTarget: number;
  milestones: TimelineMilestone[];
}

export interface TimelineMilestone {
  week: number;
  description: string;
  targetMetric: string;
}

export class StrategyEngine {
  /**
   * Generate comprehensive long-term optimization strategy
   */
  generateStrategy(
    currentScore: DesirabilityScore,
    profile: ProfileData,
    behavior: BehavioralData,
    allRecommendations: OptimizationRecommendation[]
  ): StrategyReport {
    const currentTier = currentScore.tier;
    const targetTier = this.determineTargetTier(currentTier);

    const strategy = this.buildStrategyPhases(currentTier, targetTier, allRecommendations);
    const dailyHabits = this.buildDailyHabits(currentTier, behavior);
    const weeklyActions = this.buildWeeklyActions(currentTier, profile);
    const monthlyReview = this.buildMonthlyReview();
    const avoidanceList = this.buildAvoidanceList();
    const timeline = this.buildTimeline(currentTier, targetTier);
    const metaInsights = this.generateMetaInsights(currentScore, behavior);

    return {
      currentTier,
      targetTier,
      strategy,
      dailyHabits,
      weeklyActions,
      monthlyReview,
      avoidanceList,
      timeline,
      metaInsights,
    };
  }

  /**
   * Determine realistic target tier based on current position
   */
  private determineTargetTier(current: ScoreTier): ScoreTier {
    const tierOrder = [
      ScoreTier.PENALIZED,
      ScoreTier.LOW,
      ScoreTier.BELOW_AVERAGE,
      ScoreTier.AVERAGE,
      ScoreTier.ABOVE_AVERAGE,
      ScoreTier.HIGH,
      ScoreTier.ELITE,
    ];

    const currentIndex = tierOrder.indexOf(current);
    // Target 2 tiers up (realistic goal)
    const targetIndex = Math.min(currentIndex + 2, tierOrder.length - 1);
    return tierOrder[targetIndex];
  }

  /**
   * Build phased strategy for tier advancement
   */
  private buildStrategyPhases(
    current: ScoreTier,
    target: ScoreTier,
    recommendations: OptimizationRecommendation[]
  ): StrategyPhase[] {
    const phases: StrategyPhase[] = [];

    // Phase 1: Foundation & Penalty Removal
    phases.push({
      phase: 1,
      name: 'Foundation & Penalty Removal',
      durationWeeks: 2,
      focus: 'Remove any active penalties and establish healthy baseline behaviors',
      actions: [
        'Complete profile verification if not done',
        'Fix swiping behavior - target 30-40% right swipe ratio',
        'Establish consistent daily usage pattern (2-3 short sessions)',
        'Remove spam-like content from bio',
        'Ensure minimum 4 high-quality photos',
        ...recommendations
          .filter(r => r.priority === 'critical')
          .map(r => r.title),
      ],
      expectedOutcome: 'Removal of algorithmic penalties, stable behavioral baseline established',
      milestones: [
        'Zero penalty triggers for 7 consecutive days',
        'Right swipe ratio consistently in 30-50% range',
        'Daily activity streak of 14 days',
      ],
    });

    // Phase 2: Profile Optimization
    phases.push({
      phase: 2,
      name: 'Profile Excellence',
      durationWeeks: 3,
      focus: 'Maximize profile quality signals to improve desirability scoring',
      actions: [
        'Optimize photo portfolio: headshot first, then full body, then activities',
        'Rewrite bio with conversation hooks and personality',
        'Add profession and education if applicable',
        'Link Instagram and Spotify',
        'Ensure 6+ diverse, high-quality photos',
        ...recommendations
          .filter(r => r.category === 'profile' && r.priority === 'high')
          .map(r => r.title),
      ],
      expectedOutcome: 'Profile quality score above 75, photo score above 70',
      milestones: [
        'Profile completeness above 90%',
        'Photo diversity across 4+ categories',
        'Bio with clear conversation hooks',
      ],
    });

    // Phase 3: Behavioral Optimization
    phases.push({
      phase: 3,
      name: 'Behavioral Excellence',
      durationWeeks: 4,
      focus: 'Refine behavioral patterns for maximum algorithmic favor',
      actions: [
        'Maintain strict swipe selectiveness (35% right swipe target)',
        'Optimize session timing for peak hours (7-10pm)',
        'Improve messaging quality and response times',
        'Track match rate and adjust selectiveness',
        ...recommendations
          .filter(r => r.category === 'behavior')
          .map(r => r.title),
      ],
      expectedOutcome: 'Behavioral health score above 75, reduced penalty risk',
      milestones: [
        'Match rate improvement of 20%+',
        'Reply rate above 50%',
        'Zero penalty triggers for 30 days',
      ],
    });

    // Phase 4: Engagement & Growth
    phases.push({
      phase: 4,
      name: 'Engagement Mastery',
      durationWeeks: 4,
      focus: 'Maximize engagement metrics that drive desirability growth',
      actions: [
        'Focus on conversation quality and depth',
        'Implement strategic first message framework',
        'Monitor and reduce unmatch rate',
        'Strategic photo refresh every 3-4 weeks',
        ...recommendations
          .filter(r => r.category === 'messaging')
          .map(r => r.title),
      ],
      expectedOutcome: 'Engagement score above 70, stable or growing match rate',
      milestones: [
        'Average conversation depth above 8 messages',
        'Unmatch rate below 15%',
        'Match retention above 7 days average',
      ],
    });

    // Phase 5: Sustained Excellence
    phases.push({
      phase: 5,
      name: 'Sustained Excellence & Maintenance',
      durationWeeks: -1, // Ongoing
      focus: 'Maintain tier position with consistent habits and periodic optimization',
      actions: [
        'Maintain daily usage consistency',
        'Monthly photo refresh cycle',
        'Quarterly bio refresh',
        'Continuous A/B testing of variables',
        'Monitor for emerging penalty triggers',
      ],
      expectedOutcome: `Stable ${tierLabel(target)} tier with consistent performance`,
      milestones: [
        'Sustained target tier for 30+ days',
        'All component scores above 65',
        'Zero penalties for 60+ days',
      ],
    });

    return phases;
  }

  /**
   * Build daily habit recommendations
   */
  private buildDailyHabits(tier: ScoreTier, behavior: BehavioralData): DailyHabit[] {
    return [
      {
        priority: 1,
        habit: 'Morning Check-In (5 min)',
        timeEstimate: '5 minutes',
        impact: 'Maintains activity consistency signal',
        details: 'Open app, review any new matches or messages. Send 1-2 responses if applicable.',
      },
      {
        priority: 2,
        habit: 'Selective Swiping Session (10 min)',
        timeEstimate: '10 minutes',
        impact: 'Core engagement signal + selectiveness calibration',
        details: `Swipe through 30-50 profiles with ${OPTIMAL_RANGES.swiping.rightSwipeRatio.optimal * 100}% right swipe target. Spend 3-5 seconds evaluating each profile.`,
      },
      {
        priority: 3,
        habit: 'Evening Peak Session (10 min)',
        timeEstimate: '10 minutes',
        impact: 'Peak hour visibility + messaging engagement',
        details: 'Primary swiping and messaging session during 7-10pm. Respond to all pending messages. Send personalized first messages to new matches.',
      },
      {
        priority: 4,
        habit: 'Message Quality Check',
        timeEstimate: '5 minutes',
        impact: 'Conversation depth and retention',
        details: 'Review active conversations. Send thoughtful follow-ups to maintain engagement. Avoid letting conversations stagnate.',
      },
      {
        priority: 5,
        habit: 'Brief Afternoon Session (optional)',
        timeEstimate: '3-5 minutes',
        impact: 'Additional consistency signal',
        details: 'Quick check for new matches and message responses. Light swiping if time permits.',
      },
    ];
  }

  /**
   * Build weekly action items
   */
  private buildWeeklyActions(tier: ScoreTier, profile: ProfileData): WeeklyAction[] {
    return [
      {
        action: 'Performance Review',
        dayOfWeek: 'Sunday',
        impact: 'Track progress and identify trends',
        details: 'Review weekly match rate, reply rate, conversation depth, and unmatch rate. Compare to previous weeks.',
      },
      {
        action: 'Selectiveness Calibration',
        dayOfWeek: 'Monday',
        impact: 'Maintain optimal behavioral signals',
        details: 'Review your right swipe ratio for the past week. Adjust if drifting from 30-40% target.',
      },
      {
        action: 'Message Strategy Review',
        dayOfWeek: 'Wednesday',
        impact: 'Optimize conversation success',
        details: 'Review which first message styles got replies. Refine approach based on what works.',
      },
      {
        action: 'Active Conversation Maintenance',
        dayOfWeek: 'Thursday',
        impact: 'Prevent conversation decay',
        details: 'Check all active conversations. Re-engage any going stale with thoughtful messages.',
      },
      {
        action: 'Minor Profile Tweak (biweekly)',
        impact: 'Trigger re-evaluation signals',
        details: 'Small profile update every 2 weeks: reorder photos, add/change a tag, or adjust bio slightly.',
      },
    ];
  }

  /**
   * Build monthly review checklist
   */
  private buildMonthlyReview(): MonthlyReviewItem[] {
    return [
      {
        metric: 'Match Rate Trend',
        target: 'Stable or increasing',
        evaluationMethod: 'Compare monthly average to previous month. Should be >=95% of previous.',
      },
      {
        metric: 'Reply Rate',
        target: 'Above 50%',
        evaluationMethod: 'Track total replies received vs first messages sent.',
      },
      {
        metric: 'Right Swipe Ratio Consistency',
        target: '30-40% with CV < 0.3',
        evaluationMethod: 'Calculate weekly average ratios and check variation.',
      },
      {
        metric: 'Unmatch Rate',
        target: 'Below 15%',
        evaluationMethod: 'Track unmatches as percentage of total active matches.',
      },
      {
        metric: 'Photo Freshness',
        target: 'At least 1 photo updated',
        evaluationMethod: 'Verify at least one photo was replaced or reordered in the month.',
      },
      {
        metric: 'Activity Consistency',
        target: '25+ active days out of 30',
        evaluationMethod: 'Count days with at least one app session.',
      },
      {
        metric: 'Conversation Depth',
        target: '8+ messages average per match',
        evaluationMethod: 'Average message count across matches that reached messaging phase.',
      },
    ];
  }

  /**
   * Build algorithmic penalty avoidance list
   */
  private buildAvoidanceList(): AvoidanceItem[] {
    return [
      {
        behavior: 'Mass Right-Swiping',
        risk: 'Critical',
        consequence: 'Severe scoring penalty, dramatically reduced exposure to quality matches',
        threshold: 'Right swipe ratio above 60%',
      },
      {
        behavior: 'Account Reset / Recreation',
        risk: 'Critical',
        consequence: 'Tinder increasingly penalizes recognized reset patterns. May result in shadow-ban.',
        threshold: 'Any account reset on previously used device/phone number',
      },
      {
        behavior: 'Spam Messaging',
        risk: 'High',
        consequence: 'Messaging quality penalty, reduced match visibility',
        threshold: 'Sending identical or very short messages to many matches',
      },
      {
        behavior: 'Extended Inactivity',
        risk: 'High',
        consequence: 'Score decay requiring significant effort to recover',
        threshold: 'More than 3 days without app activity',
      },
      {
        behavior: 'Excessive Profile Editing',
        risk: 'Moderate',
        consequence: 'Ranking instability, potential re-evaluation with lower placement',
        threshold: 'More than 3 significant edits per week',
      },
      {
        behavior: 'VPN / Location Spoofing',
        risk: 'High',
        consequence: 'Trust score penalty, potential account restriction',
        threshold: 'Any detected VPN or location inconsistency',
      },
      {
        behavior: 'Binge Swiping Sessions',
        risk: 'Moderate',
        consequence: 'Behavioral quality penalty, reduced session value',
        threshold: 'Sessions longer than 30 minutes or 150+ swipes in one session',
      },
      {
        behavior: 'Ignoring Matches / Not Messaging',
        risk: 'Moderate',
        consequence: 'Reduced engagement score, wasted match potential',
        threshold: 'Consistently not messaging new matches within 24 hours',
      },
    ];
  }

  /**
   * Build strategy timeline with milestones
   */
  private buildTimeline(current: ScoreTier, target: ScoreTier): StrategyTimeline {
    const tierOrder = [
      ScoreTier.PENALIZED,
      ScoreTier.LOW,
      ScoreTier.BELOW_AVERAGE,
      ScoreTier.AVERAGE,
      ScoreTier.ABOVE_AVERAGE,
      ScoreTier.HIGH,
      ScoreTier.ELITE,
    ];

    const tierDiff = tierOrder.indexOf(target) - tierOrder.indexOf(current);
    const weeksPerTier = 4; // Estimated weeks to move one tier
    const estimatedWeeks = Math.max(tierDiff * weeksPerTier, 4);

    const milestones: TimelineMilestone[] = [
      { week: 1, description: 'Foundation complete: all penalties addressed, verification done', targetMetric: 'Zero active penalties' },
      { week: 2, description: 'Profile optimization complete', targetMetric: 'Profile quality > 75' },
      { week: 4, description: 'Behavioral patterns stabilized', targetMetric: 'Consistency > 70, selectiveness calibrated' },
      { week: 6, description: 'Engagement improvements measurable', targetMetric: 'Match rate improved 15%+' },
      { week: 8, description: 'One tier advancement achieved', targetMetric: `Score in ${tierLabel(tierOrder[Math.min(tierOrder.indexOf(current) + 1, tierOrder.length - 1)])} range` },
      { week: Math.round(estimatedWeeks * 0.75), description: 'Approaching target tier', targetMetric: 'All component scores > 65' },
      { week: estimatedWeeks, description: 'Target tier achieved', targetMetric: `Score in ${tierLabel(target)} range` },
    ];

    return {
      estimatedWeeksToTarget: estimatedWeeks,
      milestones,
    };
  }

  /**
   * Generate strategic meta-insights
   *
   * These represent the core hypotheses about what Tinder rewards,
   * synthesized from all research analysis.
   */
  private generateMetaInsights(score: DesirabilityScore, behavior: BehavioralData): string[] {
    return [
      'The Tinder system likely rewards users who generate successful interactions consistently.',
      'Authentic, selective swiping behavior signals higher value to the algorithm than mass swiping.',
      'Consistent daily activity maintains score stability; binge usage and inactivity both cause decay.',
      'Profile completeness and verification establish a trust baseline that all other metrics build upon.',
      'Photo quality is the single highest-weighted factor - invest here first for maximum impact.',
      'Message quality and conversation success feed directly back into desirability scoring.',
      'Match retention (not unmatching) signals that your interactions have genuine value.',
      'The algorithm continuously re-evaluates - sustained good habits compound over time.',
      'New account boosts are temporary. Long-term success requires earning algorithmic credibility.',
      'Marketplace position matters: the same profile performs differently in different cities and age brackets.',
      'Strategic profile refreshes (monthly photo updates) likely trigger re-scoring events.',
      'The most effective optimization is not gaming the system but genuinely improving interaction quality.',
    ];
  }
}
