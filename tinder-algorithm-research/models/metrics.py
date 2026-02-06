"""
Performance and desirability metric models.

Models the measurable outcomes and internal scoring approximations
used to evaluate profile performance and algorithm placement.
"""

from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# Enumerations
# ---------------------------------------------------------------------------

class DesirabilityTier(str, Enum):
    """Hypothesised internal desirability tiers."""
    TIER_1_LOW = "tier_1_low"
    TIER_2_BELOW_AVG = "tier_2_below_avg"
    TIER_3_AVERAGE = "tier_3_average"
    TIER_4_ABOVE_AVG = "tier_4_above_avg"
    TIER_5_HIGH = "tier_5_high"
    TIER_6_TOP = "tier_6_top"


class TrendDirection(str, Enum):
    RISING = "rising"
    STABLE = "stable"
    DECLINING = "declining"


# ---------------------------------------------------------------------------
# Exposure metrics
# ---------------------------------------------------------------------------

class ExposureMetrics(BaseModel):
    """
    Metrics tracking how visible the profile is in the swipe ecosystem.

    These are the primary indicators of algorithmic placement.
    """

    window_start: datetime
    window_end: datetime

    # Estimated counts (since Tinder doesn't expose these directly)
    estimated_impressions: int = Field(0, description="Estimated times shown in other stacks")
    estimated_stack_position: float = Field(0.0, description="Avg estimated position (lower=better)")
    high_tier_exposure_ratio: float = Field(0.0, ge=0.0, le=1.0,
        description="Fraction of exposures to estimated high-value profiles")
    geographic_reach_km: float = Field(0.0, ge=0.0)

    # Incoming activity as exposure proxy
    incoming_likes: int = 0
    incoming_super_likes: int = 0
    profile_views_estimate: int = 0

    # Boost indicators
    is_in_boost_period: bool = False
    boost_source: Optional[str] = None  # "new_account", "premium", "photo_refresh", etc.

    @property
    def visibility_score(self) -> float:
        """Composite visibility indicator (0-1)."""
        if self.estimated_impressions == 0:
            return 0.0
        # Normalise against reasonable daily benchmarks
        impression_factor = min(self.estimated_impressions / 500, 1.0)
        like_factor = min(self.incoming_likes / 50, 1.0)
        tier_factor = self.high_tier_exposure_ratio
        return 0.4 * impression_factor + 0.35 * like_factor + 0.25 * tier_factor


# ---------------------------------------------------------------------------
# Matching metrics
# ---------------------------------------------------------------------------

class MatchingMetrics(BaseModel):
    """
    Core matching performance metrics.

    Track the quality and quantity of matches produced.
    """

    window_start: datetime
    window_end: datetime

    # Volume
    total_matches: int = 0
    new_matches: int = 0
    matches_from_right_swipes: int = 0
    matches_from_incoming_likes: int = 0

    # Rates
    match_rate: float = Field(0.0, ge=0.0, le=1.0, description="Matches / right swipes")
    incoming_like_rate: float = Field(0.0, ge=0.0, le=1.0, description="Incoming likes / estimated impressions")

    # Quality
    avg_match_tier_estimate: float = Field(0.0, ge=0.0, le=10.0)
    high_tier_match_ratio: float = Field(0.0, ge=0.0, le=1.0)

    # Consistency
    match_rate_7d_avg: float = Field(0.0, ge=0.0, le=1.0)
    match_rate_30d_avg: float = Field(0.0, ge=0.0, le=1.0)
    match_rate_trend: TrendDirection = TrendDirection.STABLE

    @property
    def match_quality_score(self) -> float:
        """Composite match quality indicator."""
        rate_factor = min(self.match_rate / 0.15, 1.0)  # 15% match rate as benchmark
        quality_factor = self.high_tier_match_ratio
        consistency_factor = 1.0 if self.match_rate_trend != TrendDirection.DECLINING else 0.5
        return 0.4 * rate_factor + 0.35 * quality_factor + 0.25 * consistency_factor


# ---------------------------------------------------------------------------
# Engagement metrics
# ---------------------------------------------------------------------------

class EngagementMetrics(BaseModel):
    """
    Post-match engagement performance metrics.

    Track conversation success and match retention.
    """

    window_start: datetime
    window_end: datetime

    # Messaging
    message_reply_rate: float = Field(0.0, ge=0.0, le=1.0)
    avg_conversation_length: float = 0.0
    conversations_started: int = 0
    conversations_with_exchange: int = 0

    # Retention
    match_retention_rate: float = Field(0.0, ge=0.0, le=1.0,
        description="Matches not unmatched within 7 days")
    avg_match_lifespan_days: float = 0.0
    unmatch_count: int = 0
    unmatched_by_other_count: int = 0

    # Conversion
    conversation_to_date_estimate: float = Field(0.0, ge=0.0, le=1.0,
        description="Estimated rate of conversations leading to date arrangement")

    @property
    def engagement_quality_score(self) -> float:
        """Composite engagement quality indicator."""
        reply_factor = self.message_reply_rate
        retention_factor = self.match_retention_rate
        depth_factor = min(self.avg_conversation_length / 20, 1.0)
        return 0.35 * reply_factor + 0.35 * retention_factor + 0.30 * depth_factor


# ---------------------------------------------------------------------------
# Desirability score (ELO approximation)
# ---------------------------------------------------------------------------

class DesirabilityScore(BaseModel):
    """
    Approximation of Tinder's internal desirability / ranking score.

    This models the hypothesised multi-factor scoring system that Tinder
    uses to rank profiles within the swipe stack.
    """

    timestamp: datetime = Field(default_factory=datetime.utcnow)

    # Component scores (all 0-1 normalised)
    profile_quality_score: float = Field(0.0, ge=0.0, le=1.0)
    photo_quality_score: float = Field(0.0, ge=0.0, le=1.0)
    bio_quality_score: float = Field(0.0, ge=0.0, le=1.0)
    behavioral_score: float = Field(0.0, ge=0.0, le=1.0)
    interaction_success_score: float = Field(0.0, ge=0.0, le=1.0)
    trust_credibility_score: float = Field(0.0, ge=0.0, le=1.0)
    activity_consistency_score: float = Field(0.0, ge=0.0, le=1.0)
    popularity_momentum_score: float = Field(0.0, ge=0.0, le=1.0)

    # Composite
    composite_score: float = Field(0.0, ge=0.0, le=1.0)
    estimated_tier: DesirabilityTier = DesirabilityTier.TIER_3_AVERAGE
    estimated_elo: float = Field(1000.0, description="ELO-like rating approximation")

    # Trend
    score_7d_trend: TrendDirection = TrendDirection.STABLE
    score_30d_trend: TrendDirection = TrendDirection.STABLE

    # Boost / penalty modifiers
    active_boost_multiplier: float = Field(1.0, ge=0.0)
    active_penalty_multiplier: float = Field(1.0, ge=0.0, le=1.0)

    def effective_score(self) -> float:
        """Score after applying boost/penalty modifiers."""
        return min(
            self.composite_score * self.active_boost_multiplier * self.active_penalty_multiplier,
            1.0,
        )


# ---------------------------------------------------------------------------
# Performance snapshot
# ---------------------------------------------------------------------------

class PerformanceSnapshot(BaseModel):
    """
    A complete point-in-time performance snapshot combining all metric categories.

    Used for tracking, comparison, and trend analysis.
    """

    snapshot_id: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    profile_id: str

    exposure: ExposureMetrics
    matching: MatchingMetrics
    engagement: EngagementMetrics
    desirability: DesirabilityScore

    # Context
    experiment_id: Optional[str] = None
    notes: Optional[str] = None

    @property
    def overall_performance_score(self) -> float:
        """Single composite performance indicator."""
        return (
            0.25 * self.exposure.visibility_score
            + 0.30 * self.matching.match_quality_score
            + 0.25 * self.engagement.engagement_quality_score
            + 0.20 * self.desirability.effective_score()
        )
