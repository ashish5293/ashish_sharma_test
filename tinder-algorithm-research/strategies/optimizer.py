"""
Strategy recommendation and optimization engine.

Analyses current profile state, behavioural data, and performance metrics
to generate actionable optimization recommendations ranked by
estimated impact.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from typing import Optional

from config.defaults import (
    BOOST_TRIGGERS,
    MIN_PHOTO_COUNT,
    OPTIMAL_BIO_LENGTH_WORDS,
    OPTIMAL_PHOTO_COUNT,
    OPTIMAL_RIGHT_SWIPE_RATIO,
    OPTIMAL_SESSIONS_PER_DAY,
    OPTIMAL_SESSION_DURATION_MINUTES,
    PENALTY_TRIGGERS,
)
from models.behavior import (
    AppUsageBehavior,
    MessagingBehavior,
    ProfileEditBehavior,
    SwipeBehavior,
    TrustSignals,
)
from models.metrics import DesirabilityScore, MatchingMetrics, EngagementMetrics
from models.profile import ProfileData, VerificationStatus


class Priority(str, Enum):
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class Category(str, Enum):
    PROFILE = "profile"
    PHOTOS = "photos"
    BIO = "bio"
    SWIPING = "swiping"
    USAGE = "usage"
    MESSAGING = "messaging"
    TRUST = "trust"
    EDITING = "editing"
    MARKETPLACE = "marketplace"


@dataclass
class Recommendation:
    """A single actionable optimization recommendation."""
    title: str
    description: str
    category: Category
    priority: Priority
    estimated_impact: float  # 0-1 scale
    effort_level: str  # "low", "medium", "high"
    current_value: Optional[str] = None
    target_value: Optional[str] = None
    rationale: str = ""
    related_boost: Optional[str] = None
    related_penalty: Optional[str] = None


@dataclass
class OptimizationReport:
    """Complete optimization report with recommendations."""
    profile_id: str
    generated_at: datetime = field(default_factory=datetime.utcnow)
    current_score: Optional[float] = None
    current_tier: Optional[str] = None
    recommendations: list[Recommendation] = field(default_factory=list)
    critical_count: int = 0
    high_count: int = 0
    medium_count: int = 0
    low_count: int = 0
    estimated_score_improvement: float = 0.0

    @property
    def total_recommendations(self) -> int:
        return len(self.recommendations)


class StrategyOptimizer:
    """
    Analyses profile state and generates optimization recommendations.

    Examines all optimization variables across profile, behavioural,
    and performance domains to identify the highest-impact improvements.
    """

    def generate_report(
        self,
        profile: ProfileData,
        score: Optional[DesirabilityScore] = None,
        swipe: Optional[SwipeBehavior] = None,
        usage: Optional[AppUsageBehavior] = None,
        messaging: Optional[MessagingBehavior] = None,
        editing: Optional[ProfileEditBehavior] = None,
        trust: Optional[TrustSignals] = None,
        matching: Optional[MatchingMetrics] = None,
        engagement: Optional[EngagementMetrics] = None,
    ) -> OptimizationReport:
        """
        Generate a complete optimization report.

        Analyses all available data and produces prioritised recommendations.
        """
        recs: list[Recommendation] = []

        # Profile optimizations
        recs.extend(self._analyse_profile(profile))
        recs.extend(self._analyse_photos(profile))
        recs.extend(self._analyse_bio(profile))

        # Behavioral optimizations
        if swipe:
            recs.extend(self._analyse_swiping(swipe))
        if usage:
            recs.extend(self._analyse_usage(usage))
        if messaging:
            recs.extend(self._analyse_messaging(messaging))
        if trust:
            recs.extend(self._analyse_trust(trust))
        if editing:
            recs.extend(self._analyse_editing(editing))

        # Sort by estimated impact (highest first)
        recs.sort(key=lambda r: (-self._priority_weight(r.priority), -r.estimated_impact))

        # Build report
        report = OptimizationReport(
            profile_id=profile.profile_id,
            current_score=score.composite_score if score else None,
            current_tier=score.estimated_tier.value if score else None,
            recommendations=recs,
            critical_count=sum(1 for r in recs if r.priority == Priority.CRITICAL),
            high_count=sum(1 for r in recs if r.priority == Priority.HIGH),
            medium_count=sum(1 for r in recs if r.priority == Priority.MEDIUM),
            low_count=sum(1 for r in recs if r.priority == Priority.LOW),
        )

        # Estimate total possible improvement
        report.estimated_score_improvement = min(
            sum(r.estimated_impact * 0.3 for r in recs[:5]), 0.30
        )

        return report

    # ------------------------------------------------------------------
    # Profile analysis
    # ------------------------------------------------------------------

    def _analyse_profile(self, profile: ProfileData) -> list[Recommendation]:
        recs = []

        # Verification
        if profile.demographics.verification_status != VerificationStatus.VERIFIED:
            recs.append(Recommendation(
                title="Complete Profile Verification",
                description="Verify your profile through Tinder's photo verification process.",
                category=Category.TRUST,
                priority=Priority.HIGH,
                estimated_impact=0.15,
                effort_level="low",
                current_value="unverified",
                target_value="verified",
                rationale=(
                    "Verification is a strong trust signal likely used in ranking. "
                    "It may trigger a temporary visibility boost and increases "
                    "match confidence for potential matches."
                ),
                related_boost="verification_complete",
            ))

        # Social links
        if not profile.demographics.linked_instagram:
            recs.append(Recommendation(
                title="Link Instagram Account",
                description="Connect your Instagram to add social proof and additional photos.",
                category=Category.PROFILE,
                priority=Priority.MEDIUM,
                estimated_impact=0.08,
                effort_level="low",
                current_value="not_linked",
                target_value="linked",
                rationale=(
                    "Linked Instagram provides social proof and additional visual "
                    "content. It signals authenticity and may improve trust scoring."
                ),
            ))

        if not profile.demographics.linked_spotify:
            recs.append(Recommendation(
                title="Link Spotify Account",
                description="Connect Spotify to show music taste and add personality signal.",
                category=Category.PROFILE,
                priority=Priority.LOW,
                estimated_impact=0.03,
                effort_level="low",
                current_value="not_linked",
                target_value="linked",
                rationale="Spotify integration adds personality dimension and completeness.",
            ))

        # Lifestyle tags
        if len(profile.demographics.lifestyle_tags) < 3:
            recs.append(Recommendation(
                title="Add Lifestyle/Interest Tags",
                description="Add at least 5 interest tags to improve matching accuracy.",
                category=Category.PROFILE,
                priority=Priority.MEDIUM,
                estimated_impact=0.05,
                effort_level="low",
                current_value=str(len(profile.demographics.lifestyle_tags)),
                target_value="5+",
                rationale=(
                    "Interest tags improve matching precision and increase the "
                    "chance of being shown to compatible profiles."
                ),
            ))

        # Relationship intent
        if not profile.demographics.relationship_intent:
            recs.append(Recommendation(
                title="Set Relationship Intent",
                description="Specify what you're looking for to improve match quality.",
                category=Category.PROFILE,
                priority=Priority.LOW,
                estimated_impact=0.03,
                effort_level="low",
                current_value="not_set",
                target_value="specified",
                rationale="Clear intent signals help the algorithm match you with aligned users.",
            ))

        return recs

    def _analyse_photos(self, profile: ProfileData) -> list[Recommendation]:
        recs = []
        photos = profile.photos

        # Photo count
        if photos.total_count < MIN_PHOTO_COUNT:
            recs.append(Recommendation(
                title="Add More Photos",
                description=f"Upload at least {OPTIMAL_PHOTO_COUNT} photos for optimal visibility.",
                category=Category.PHOTOS,
                priority=Priority.CRITICAL,
                estimated_impact=0.25,
                effort_level="medium",
                current_value=str(photos.total_count),
                target_value=str(OPTIMAL_PHOTO_COUNT),
                rationale=(
                    "Photo count is one of the strongest profile quality signals. "
                    "Profiles with fewer than 3 photos are likely ranked significantly lower."
                ),
            ))
        elif photos.total_count < OPTIMAL_PHOTO_COUNT:
            recs.append(Recommendation(
                title="Add Additional Photos",
                description=f"Increase to {OPTIMAL_PHOTO_COUNT} photos for better diversity signals.",
                category=Category.PHOTOS,
                priority=Priority.HIGH,
                estimated_impact=0.12,
                effort_level="medium",
                current_value=str(photos.total_count),
                target_value=str(OPTIMAL_PHOTO_COUNT),
                rationale="More photos allow showcasing different aspects of personality and lifestyle.",
            ))

        # Photo quality
        if photos.avg_quality_score < 0.6:
            recs.append(Recommendation(
                title="Improve Photo Quality",
                description="Replace low-quality photos with well-lit, high-resolution images.",
                category=Category.PHOTOS,
                priority=Priority.HIGH,
                estimated_impact=0.20,
                effort_level="high",
                current_value=f"{photos.avg_quality_score:.2f}",
                target_value="0.80+",
                rationale=(
                    "Image quality strongly correlates with perceived attractiveness. "
                    "Good lighting, composition, and resolution are likely weighted heavily."
                ),
            ))

        # First photo
        if not photos.has_clear_face_first:
            recs.append(Recommendation(
                title="Lead with Clear Face Photo",
                description="Set a clear, well-lit solo portrait as your first photo.",
                category=Category.PHOTOS,
                priority=Priority.CRITICAL,
                estimated_impact=0.20,
                effort_level="low",
                current_value="no_clear_face_first",
                target_value="clear_face_first",
                rationale=(
                    "The first photo drives initial impression and swipe decision. "
                    "A clear, smiling face photo is hypothesised to maximise right-swipe rate."
                ),
            ))

        # Diversity
        if photos.activity_diversity_score < 0.4:
            recs.append(Recommendation(
                title="Diversify Photo Types",
                description="Include a mix of solo, activity, travel, and social photos.",
                category=Category.PHOTOS,
                priority=Priority.MEDIUM,
                estimated_impact=0.08,
                effort_level="medium",
                current_value=f"{photos.activity_diversity_score:.2f}",
                target_value="0.60+",
                rationale=(
                    "Photo diversity signals a well-rounded lifestyle and provides "
                    "multiple conversation starters."
                ),
            ))

        # Freshness
        if photos.refresh_frequency_days and photos.refresh_frequency_days > 90:
            recs.append(Recommendation(
                title="Refresh Photos",
                description="Update at least 2 photos to trigger potential re-evaluation.",
                category=Category.PHOTOS,
                priority=Priority.MEDIUM,
                estimated_impact=0.15,
                effort_level="medium",
                current_value=f"{photos.refresh_frequency_days:.0f} days",
                target_value="< 90 days",
                rationale=(
                    "Photo updates may trigger algorithmic re-evaluation and "
                    "temporary visibility boosts."
                ),
                related_boost="new_high_quality_photos",
            ))

        return recs

    def _analyse_bio(self, profile: ProfileData) -> list[Recommendation]:
        recs = []
        bio = profile.bio

        if not bio.has_bio:
            recs.append(Recommendation(
                title="Write a Bio",
                description="Add a bio with personality, humor, and conversation hooks.",
                category=Category.BIO,
                priority=Priority.HIGH,
                estimated_impact=0.10,
                effort_level="medium",
                current_value="no_bio",
                target_value="compelling_bio",
                rationale=(
                    "Profiles without bios signal low effort and likely receive "
                    "lower ranking scores."
                ),
            ))
            return recs

        min_words, max_words = OPTIMAL_BIO_LENGTH_WORDS
        if bio.word_count < min_words:
            recs.append(Recommendation(
                title="Expand Bio Length",
                description=f"Aim for {min_words}-{max_words} words for optimal engagement.",
                category=Category.BIO,
                priority=Priority.MEDIUM,
                estimated_impact=0.05,
                effort_level="low",
                current_value=f"{bio.word_count} words",
                target_value=f"{min_words}-{max_words} words",
                rationale="Very short bios may not provide enough signal for matching or hooks for conversation.",
            ))

        if not bio.has_conversation_hooks:
            recs.append(Recommendation(
                title="Add Conversation Hooks",
                description="Include questions, unique details, or prompts that invite responses.",
                category=Category.BIO,
                priority=Priority.MEDIUM,
                estimated_impact=0.06,
                effort_level="low",
                current_value="no_hooks",
                target_value="2+ hooks",
                rationale="Conversation hooks increase first-message reply rates by giving matches a clear opener.",
            ))

        if bio.humor_score < 0.3:
            recs.append(Recommendation(
                title="Add Humour to Bio",
                description="Include a witty line or humorous observation.",
                category=Category.BIO,
                priority=Priority.LOW,
                estimated_impact=0.04,
                effort_level="medium",
                current_value=f"humor_score: {bio.humor_score:.2f}",
                target_value="humor_score: 0.50+",
                rationale="Humor is consistently rated as attractive and may increase right-swipe rate.",
            ))

        if bio.contains_spam_patterns:
            recs.append(Recommendation(
                title="Remove Spam-Like Content from Bio",
                description="Remove social media handles, promotional content, or repetitive text.",
                category=Category.BIO,
                priority=Priority.CRITICAL,
                estimated_impact=0.15,
                effort_level="low",
                current_value="contains_spam",
                target_value="clean_bio",
                rationale="Spam patterns likely trigger ranking penalties and may flag the account.",
                related_penalty="spam_messaging",
            ))

        return recs

    def _analyse_swiping(self, swipe: SwipeBehavior) -> list[Recommendation]:
        recs = []
        lo, hi = OPTIMAL_RIGHT_SWIPE_RATIO

        if swipe.is_mass_swiping:
            recs.append(Recommendation(
                title="Stop Mass Swiping - Critical Penalty Risk",
                description="Reduce right-swipe ratio and increase evaluation time per profile.",
                category=Category.SWIPING,
                priority=Priority.CRITICAL,
                estimated_impact=0.30,
                effort_level="medium",
                current_value=f"ratio: {swipe.right_swipe_ratio:.2f}, speed: {swipe.avg_time_per_swipe_seconds:.1f}s",
                target_value=f"ratio: {lo:.2f}-{hi:.2f}, speed: 2-5s",
                rationale=(
                    "Mass swiping is the most commonly penalised behaviour. "
                    "The algorithm likely reduces visibility significantly for users "
                    "who right-swipe indiscriminately."
                ),
                related_penalty="mass_swiping",
            ))

        elif swipe.right_swipe_ratio > hi:
            recs.append(Recommendation(
                title="Increase Swipe Selectiveness",
                description=f"Reduce right-swipe ratio from {swipe.right_swipe_ratio:.0%} to {lo:.0%}-{hi:.0%}.",
                category=Category.SWIPING,
                priority=Priority.HIGH,
                estimated_impact=0.15,
                effort_level="medium",
                current_value=f"{swipe.right_swipe_ratio:.0%}",
                target_value=f"{lo:.0%}-{hi:.0%}",
                rationale=(
                    "Higher selectiveness signals to the algorithm that your "
                    "right-swipes are genuine, likely improving match quality shown to you."
                ),
            ))

        elif swipe.right_swipe_ratio < lo:
            recs.append(Recommendation(
                title="Slightly Increase Right-Swipe Rate",
                description=f"Current ratio ({swipe.right_swipe_ratio:.0%}) may be too low for algorithm engagement.",
                category=Category.SWIPING,
                priority=Priority.LOW,
                estimated_impact=0.05,
                effort_level="low",
                current_value=f"{swipe.right_swipe_ratio:.0%}",
                target_value=f"{lo:.0%}-{hi:.0%}",
                rationale="Very low right-swipe rates may reduce the algorithm's ability to learn your preferences.",
            ))

        if swipe.avg_time_per_swipe_seconds < 1.5:
            recs.append(Recommendation(
                title="Spend More Time Evaluating Profiles",
                description="Take 2-5 seconds per profile to signal genuine evaluation.",
                category=Category.SWIPING,
                priority=Priority.MEDIUM,
                estimated_impact=0.08,
                effort_level="low",
                current_value=f"{swipe.avg_time_per_swipe_seconds:.1f}s",
                target_value="2-5 seconds",
                rationale="Very fast swiping may be flagged as bot-like behaviour.",
            ))

        return recs

    def _analyse_usage(self, usage: AppUsageBehavior) -> list[Recommendation]:
        recs = []

        if not usage.has_healthy_pattern:
            lo_s, hi_s = OPTIMAL_SESSIONS_PER_DAY
            lo_d, hi_d = OPTIMAL_SESSION_DURATION_MINUTES

            if usage.avg_sessions_per_day < lo_s:
                recs.append(Recommendation(
                    title="Increase Daily Activity",
                    description=f"Aim for {lo_s}-{hi_s} sessions per day for consistent visibility.",
                    category=Category.USAGE,
                    priority=Priority.HIGH,
                    estimated_impact=0.12,
                    effort_level="low",
                    current_value=f"{usage.avg_sessions_per_day:.1f} sessions/day",
                    target_value=f"{lo_s}-{hi_s} sessions/day",
                    rationale="Consistent daily activity is hypothesised to be a strong boosting signal.",
                ))

            if usage.avg_session_duration_minutes > hi_d * 2:
                recs.append(Recommendation(
                    title="Reduce Session Length",
                    description="Break long sessions into multiple shorter ones throughout the day.",
                    category=Category.USAGE,
                    priority=Priority.MEDIUM,
                    estimated_impact=0.08,
                    effort_level="low",
                    current_value=f"{usage.avg_session_duration_minutes:.0f} min",
                    target_value=f"{lo_d}-{hi_d} min per session",
                    rationale="Binge sessions may signal unhealthy usage patterns to the algorithm.",
                ))

        if usage.longest_inactivity_gap_hours > 72:
            recs.append(Recommendation(
                title="Maintain Activity Consistency",
                description="Avoid gaps longer than 2-3 days to prevent inactivity penalties.",
                category=Category.USAGE,
                priority=Priority.HIGH,
                estimated_impact=0.12,
                effort_level="low",
                current_value=f"{usage.longest_inactivity_gap_hours:.0f} hours gap",
                target_value="< 48 hours between sessions",
                rationale=(
                    "Extended inactivity likely triggers ranking penalties. "
                    "Returning from long gaps may place your profile lower in stacks."
                ),
                related_penalty="long_inactivity",
            ))

        if usage.activity_consistency_score < 0.5:
            recs.append(Recommendation(
                title="Establish Regular Usage Pattern",
                description="Use the app at consistent times daily (e.g., evening sessions).",
                category=Category.USAGE,
                priority=Priority.MEDIUM,
                estimated_impact=0.08,
                effort_level="low",
                current_value=f"consistency: {usage.activity_consistency_score:.2f}",
                target_value="consistency: 0.70+",
                rationale="Predictable usage patterns signal genuine engagement to the algorithm.",
            ))

        return recs

    def _analyse_messaging(self, messaging: MessagingBehavior) -> list[Recommendation]:
        recs = []

        if messaging.reply_rate < 0.3:
            recs.append(Recommendation(
                title="Improve First Message Quality",
                description="Send personalised, engaging opening messages that reference the match's profile.",
                category=Category.MESSAGING,
                priority=Priority.HIGH,
                estimated_impact=0.15,
                effort_level="high",
                current_value=f"reply_rate: {messaging.reply_rate:.0%}",
                target_value="reply_rate: 40%+",
                rationale=(
                    "Low reply rates may signal poor interaction quality to the "
                    "algorithm, potentially affecting desirability scoring."
                ),
            ))

        if messaging.avg_first_message_delay_minutes > 360:
            recs.append(Recommendation(
                title="Send First Messages Sooner",
                description="Message new matches within 1-6 hours for best response rates.",
                category=Category.MESSAGING,
                priority=Priority.MEDIUM,
                estimated_impact=0.06,
                effort_level="low",
                current_value=f"{messaging.avg_first_message_delay_minutes:.0f} min delay",
                target_value="< 360 min delay",
                rationale="Prompt messaging demonstrates engagement and may improve interaction success metrics.",
            ))

        if messaging.unmatch_rate > 0.3:
            recs.append(Recommendation(
                title="Reduce Unmatch Rate",
                description="Improve conversation quality and avoid topics that lead to unmatching.",
                category=Category.MESSAGING,
                priority=Priority.HIGH,
                estimated_impact=0.15,
                effort_level="high",
                current_value=f"unmatch_rate: {messaging.unmatch_rate:.0%}",
                target_value="unmatch_rate: < 15%",
                rationale="High unmatch rates are likely a strong negative signal in desirability scoring.",
                related_penalty="high_unmatch_report_rate",
            ))

        if messaging.avg_message_length < 15:
            recs.append(Recommendation(
                title="Write Longer, More Thoughtful Messages",
                description="Aim for 20-100 character messages that show genuine interest.",
                category=Category.MESSAGING,
                priority=Priority.MEDIUM,
                estimated_impact=0.05,
                effort_level="medium",
                current_value=f"{messaging.avg_message_length:.0f} chars avg",
                target_value="20-100 chars avg",
                rationale="Very short messages may indicate low-effort interactions.",
            ))

        return recs

    def _analyse_trust(self, trust: TrustSignals) -> list[Recommendation]:
        recs = []

        if trust.account_reset_count > 0:
            recs.append(Recommendation(
                title="Avoid Further Account Resets",
                description="Account resets are tracked and penalised. Build on current account.",
                category=Category.TRUST,
                priority=Priority.HIGH,
                estimated_impact=0.20,
                effort_level="low",
                current_value=f"{trust.account_reset_count} resets",
                target_value="0 future resets",
                rationale=(
                    "Tinder tracks device and phone number across resets. "
                    "Frequent resets likely result in severe ranking penalties."
                ),
                related_penalty="frequent_account_resets",
            ))

        if trust.uses_vpn:
            recs.append(Recommendation(
                title="Disable VPN While Using Tinder",
                description="VPN usage may trigger suspicious location flags.",
                category=Category.TRUST,
                priority=Priority.MEDIUM,
                estimated_impact=0.08,
                effort_level="low",
                current_value="vpn_active",
                target_value="no_vpn",
                rationale="Location inconsistencies from VPN may flag the account as suspicious.",
                related_penalty="suspicious_device_location",
            ))

        if not trust.has_active_subscription:
            recs.append(Recommendation(
                title="Consider Premium Subscription",
                description="Premium subscribers likely receive ongoing visibility boosts.",
                category=Category.TRUST,
                priority=Priority.LOW,
                estimated_impact=0.10,
                effort_level="low",
                current_value="free_tier",
                target_value="premium",
                rationale=(
                    "Premium features like unlimited likes, boosts, and priority "
                    "placement directly improve visibility beyond algorithmic ranking."
                ),
                related_boost="premium_subscription",
            ))

        return recs

    def _analyse_editing(self, editing: ProfileEditBehavior) -> list[Recommendation]:
        recs = []

        if editing.is_excessive_editing:
            recs.append(Recommendation(
                title="Reduce Profile Edit Frequency",
                description="Limit major edits to once every 2-3 weeks.",
                category=Category.EDITING,
                priority=Priority.MEDIUM,
                estimated_impact=0.08,
                effort_level="low",
                current_value=f"{editing.total_edits} edits, avg {editing.avg_days_between_edits:.1f} days between",
                target_value="1 major edit per 2-3 weeks",
                rationale="Excessive editing may signal instability and trigger ranking penalties.",
                related_penalty="excessive_edits",
            ))

        if editing.days_since_last_edit and editing.days_since_last_edit > 60:
            recs.append(Recommendation(
                title="Perform Strategic Profile Refresh",
                description="Update 2-3 photos and refine bio to trigger re-evaluation.",
                category=Category.EDITING,
                priority=Priority.MEDIUM,
                estimated_impact=0.15,
                effort_level="medium",
                current_value=f"{editing.days_since_last_edit:.0f} days since last edit",
                target_value="refresh every 3-4 weeks",
                rationale=(
                    "Strategic profile refreshes may trigger algorithmic re-evaluation "
                    "and temporary visibility boosts."
                ),
                related_boost="major_profile_refresh",
            ))

        return recs

    @staticmethod
    def _priority_weight(priority: Priority) -> int:
        return {
            Priority.CRITICAL: 4,
            Priority.HIGH: 3,
            Priority.MEDIUM: 2,
            Priority.LOW: 1,
        }[priority]
