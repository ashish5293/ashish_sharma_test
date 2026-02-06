"""
Behavioral optimization data models.

Models all user-behavior variables hypothesised to influence Tinder's
ranking algorithm, including swiping patterns, app usage, messaging
habits, profile editing frequency, and trust/security signals.
"""

from __future__ import annotations

from datetime import datetime, time
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# Enumerations
# ---------------------------------------------------------------------------

class SwipeDirection(str, Enum):
    LEFT = "left"
    RIGHT = "right"
    SUPER_LIKE = "super_like"


class SessionTimeOfDay(str, Enum):
    EARLY_MORNING = "early_morning"   # 5am - 8am
    MORNING = "morning"               # 8am - 12pm
    AFTERNOON = "afternoon"           # 12pm - 5pm
    EVENING = "evening"               # 5pm - 9pm
    NIGHT = "night"                   # 9pm - 12am
    LATE_NIGHT = "late_night"         # 12am - 5am


class EditType(str, Enum):
    PHOTO_ADD = "photo_add"
    PHOTO_REMOVE = "photo_remove"
    PHOTO_REORDER = "photo_reorder"
    PHOTO_REPLACE = "photo_replace"
    BIO_UPDATE = "bio_update"
    DEMOGRAPHIC_EDIT = "demographic_edit"
    INTEREST_CHANGE = "interest_change"
    SETTINGS_CHANGE = "settings_change"


class EditMagnitude(str, Enum):
    MINOR = "minor"    # small text tweak, reorder
    MODERATE = "moderate"  # bio rewrite, photo swap
    MAJOR = "major"    # full profile overhaul


# ---------------------------------------------------------------------------
# Swipe behavior
# ---------------------------------------------------------------------------

class SwipeEvent(BaseModel):
    """A single swipe action."""
    timestamp: datetime
    direction: SwipeDirection
    time_spent_seconds: float = Field(0.0, ge=0.0, description="Time spent viewing before swipe")
    target_estimated_tier: Optional[int] = Field(None, ge=1, le=10, description="Estimated desirability tier of target")


class SwipeBehavior(BaseModel):
    """
    Aggregate swiping behavior metrics for a given time window.

    Research goal: identify swipe patterns correlated with ranking improvement.
    """

    window_start: datetime
    window_end: datetime
    total_swipes: int = 0
    right_swipes: int = 0
    left_swipes: int = 0
    super_likes: int = 0

    # Derived ratios
    right_swipe_ratio: float = Field(0.0, ge=0.0, le=1.0, description="Fraction of right swipes out of total")
    selectiveness_score: float = Field(0.0, ge=0.0, le=1.0, description="Higher = more selective")

    # Timing
    avg_time_per_swipe_seconds: float = Field(0.0, ge=0.0)
    median_time_per_swipe_seconds: float = Field(0.0, ge=0.0)
    time_variance: float = Field(0.0, ge=0.0)

    # Calibration
    selectivity_trend: float = Field(0.0, description="Positive = becoming more selective over time")
    match_rate_from_right_swipes: float = Field(0.0, ge=0.0, le=1.0)

    # Raw events (optional for detailed analysis)
    events: list[SwipeEvent] = Field(default_factory=list)

    @property
    def is_mass_swiping(self) -> bool:
        """Flag behaviour likely penalised as mass swiping."""
        return (
            self.right_swipe_ratio > 0.85
            and self.avg_time_per_swipe_seconds < 1.0
            and self.total_swipes > 50
        )

    @property
    def is_healthy_selectiveness(self) -> bool:
        """Check if selectiveness is in the hypothesised optimal range."""
        return 0.25 <= self.right_swipe_ratio <= 0.55


# ---------------------------------------------------------------------------
# App usage behavior
# ---------------------------------------------------------------------------

class AppSession(BaseModel):
    """A single app usage session."""
    session_start: datetime
    session_end: datetime
    duration_minutes: float = Field(0.0, ge=0.0)
    swipes_in_session: int = 0
    messages_sent: int = 0
    time_of_day: Optional[SessionTimeOfDay] = None


class AppUsageBehavior(BaseModel):
    """
    Aggregate app usage patterns for a given time window.

    Research goal: determine engagement habits correlated with algorithmic boosting.
    """

    window_start: datetime
    window_end: datetime
    total_sessions: int = 0
    avg_sessions_per_day: float = 0.0
    avg_session_duration_minutes: float = 0.0
    total_active_minutes: float = 0.0

    # Time-of-day distribution
    peak_usage_time: Optional[SessionTimeOfDay] = None
    evening_session_ratio: float = Field(0.0, ge=0.0, le=1.0)
    late_night_session_ratio: float = Field(0.0, ge=0.0, le=1.0)

    # Consistency
    daily_activity_streak: int = 0
    activity_consistency_score: float = Field(0.0, ge=0.0, le=1.0, description="1 = very consistent daily usage")
    longest_inactivity_gap_hours: float = 0.0
    binge_session_count: int = Field(0, description="Sessions longer than 30 minutes")

    # Return patterns
    days_since_last_activity: float = 0.0
    is_returning_from_inactivity: bool = False

    sessions: list[AppSession] = Field(default_factory=list)

    @property
    def has_healthy_pattern(self) -> bool:
        """Check if usage pattern matches hypothesised optimal engagement."""
        return (
            2.0 <= self.avg_sessions_per_day <= 5.0
            and 5.0 <= self.avg_session_duration_minutes <= 20.0
            and self.activity_consistency_score >= 0.6
            and self.longest_inactivity_gap_hours < 72
        )


# ---------------------------------------------------------------------------
# Messaging behavior
# ---------------------------------------------------------------------------

class MessageEvent(BaseModel):
    """A single message interaction."""
    timestamp: datetime
    is_outgoing: bool
    match_id: str
    message_length: int = 0
    word_count: int = 0
    response_latency_minutes: Optional[float] = None
    is_first_message: bool = False
    is_opener: bool = False
    received_reply: Optional[bool] = None


class MessagingBehavior(BaseModel):
    """
    Aggregate messaging metrics.

    Research goal: identify communication habits associated with higher desirability ranking.
    """

    window_start: datetime
    window_end: datetime

    # Volume
    total_messages_sent: int = 0
    total_messages_received: int = 0
    total_first_messages: int = 0
    first_message_count: int = 0

    # Quality
    avg_message_length: float = 0.0
    avg_word_count: float = 0.0
    message_originality_score: float = Field(0.0, ge=0.0, le=1.0)

    # Timing
    avg_first_message_delay_minutes: float = 0.0
    avg_response_latency_minutes: float = 0.0
    median_response_latency_minutes: float = 0.0

    # Engagement depth
    avg_conversation_depth: float = Field(0.0, description="Avg messages per conversation thread")
    conversations_with_reply: int = 0
    reply_rate: float = Field(0.0, ge=0.0, le=1.0)
    conversation_retention_rate: float = Field(0.0, ge=0.0, le=1.0)

    # Negative signals
    unmatch_rate: float = Field(0.0, ge=0.0, le=1.0)
    reported_count: int = 0
    ghosted_count: int = 0

    events: list[MessageEvent] = Field(default_factory=list)

    @property
    def is_high_quality_messaging(self) -> bool:
        """Check if messaging behaviour aligns with hypothesised positive signals."""
        return (
            self.reply_rate >= 0.4
            and self.avg_message_length >= 30
            and self.avg_first_message_delay_minutes <= 360
            and self.unmatch_rate <= 0.2
        )


# ---------------------------------------------------------------------------
# Profile editing behavior
# ---------------------------------------------------------------------------

class ProfileEditEvent(BaseModel):
    """A single profile edit event."""
    timestamp: datetime
    edit_type: EditType
    magnitude: EditMagnitude
    description: Optional[str] = None


class ProfileEditBehavior(BaseModel):
    """
    Aggregate profile editing patterns.

    Research goal: determine whether edits trigger ranking resets or boosts.
    """

    window_start: datetime
    window_end: datetime
    total_edits: int = 0
    photo_replacements: int = 0
    bio_updates: int = 0
    demographic_edits: int = 0
    reorder_events: int = 0
    major_edit_count: int = 0
    minor_edit_count: int = 0

    avg_days_between_edits: Optional[float] = None
    last_edit_date: Optional[datetime] = None
    days_since_last_edit: Optional[float] = None

    # Boost/penalty indicators
    ranking_change_after_edit: Optional[float] = Field(
        None, description="Observed change in estimated ranking after last edit"
    )
    edit_triggered_boost: Optional[bool] = None

    events: list[ProfileEditEvent] = Field(default_factory=list)

    @property
    def is_excessive_editing(self) -> bool:
        """Flag potentially penalised excessive editing."""
        if self.avg_days_between_edits is not None and self.avg_days_between_edits < 1.0:
            return True
        return self.total_edits > 20 and self.major_edit_count > 5


# ---------------------------------------------------------------------------
# Trust & security signals
# ---------------------------------------------------------------------------

class TrustSignals(BaseModel):
    """
    Account-level trust and security signals.

    Research goal: understand signals associated with account credibility
    and ranking stability.
    """

    account_age_days: int = 0
    is_verified: bool = False
    device_consistency: bool = True
    same_device_days: int = 0
    location_stability_score: float = Field(0.0, ge=0.0, le=1.0)
    uses_vpn: bool = False
    recent_travel_events: int = 0
    account_reset_count: int = 0
    days_since_last_reset: Optional[float] = None
    phone_number_verified: bool = False
    email_verified: bool = False
    linked_social_count: int = 0
    has_active_subscription: bool = False
    subscription_tier: Optional[str] = None  # "plus", "gold", "platinum"

    @property
    def trust_tier(self) -> str:
        """Estimate trust tier based on signals."""
        score = 0.0
        if self.is_verified:
            score += 0.25
        if self.device_consistency:
            score += 0.15
        if not self.uses_vpn:
            score += 0.10
        if self.account_reset_count == 0:
            score += 0.15
        if self.account_age_days > 30:
            score += 0.10
        if self.phone_number_verified:
            score += 0.10
        if self.linked_social_count >= 1:
            score += 0.15

        if score >= 0.7:
            return "high"
        elif score >= 0.4:
            return "medium"
        return "low"
