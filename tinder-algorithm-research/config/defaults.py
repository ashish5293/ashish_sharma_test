"""
Default configuration and weight constants for the research framework.

These represent best-guess hypotheses about how Tinder weighs different
factors in its ranking algorithm. All weights are tuneable and should be
calibrated through experimentation.
"""

from __future__ import annotations

# ---------------------------------------------------------------------------
# Desirability score component weights
# ---------------------------------------------------------------------------
# These weights determine how much each factor contributes to the composite
# desirability score. They sum to 1.0.

DESIRABILITY_WEIGHTS = {
    "profile_quality": 0.15,
    "photo_quality": 0.20,
    "bio_quality": 0.05,
    "behavioral_score": 0.15,
    "interaction_success": 0.20,
    "trust_credibility": 0.05,
    "activity_consistency": 0.10,
    "popularity_momentum": 0.10,
}

# ---------------------------------------------------------------------------
# Profile quality sub-weights
# ---------------------------------------------------------------------------

PROFILE_QUALITY_WEIGHTS = {
    "completeness": 0.30,
    "verification": 0.20,
    "photo_count_optimal": 0.20,
    "bio_present": 0.10,
    "social_links": 0.10,
    "lifestyle_tags": 0.10,
}

# ---------------------------------------------------------------------------
# Photo scoring weights
# ---------------------------------------------------------------------------

PHOTO_SCORING_WEIGHTS = {
    "count_score": 0.15,        # Having enough photos
    "quality_avg": 0.25,        # Average image quality
    "first_photo_quality": 0.20, # Quality of the lead photo
    "diversity": 0.15,          # Variety in photo types
    "clear_face": 0.15,         # Face clearly visible
    "freshness": 0.10,          # How recently photos were updated
}

OPTIMAL_PHOTO_COUNT = 6         # Hypothesised optimal number
MIN_PHOTO_COUNT = 3             # Minimum for competitive ranking
MAX_PHOTO_FRESHNESS_DAYS = 90   # Photos older than this may reduce score

# ---------------------------------------------------------------------------
# Bio scoring weights
# ---------------------------------------------------------------------------

BIO_SCORING_WEIGHTS = {
    "has_bio": 0.20,
    "length_optimal": 0.15,
    "readability": 0.15,
    "humor": 0.15,
    "originality": 0.15,
    "conversation_hooks": 0.10,
    "positive_sentiment": 0.10,
}

OPTIMAL_BIO_LENGTH_WORDS = (20, 80)  # Min/max ideal word count
SPAM_PENALTY = -0.30

# ---------------------------------------------------------------------------
# Behavioral scoring weights
# ---------------------------------------------------------------------------

BEHAVIORAL_WEIGHTS = {
    "swipe_selectiveness": 0.25,
    "swipe_timing": 0.10,
    "usage_consistency": 0.25,
    "messaging_quality": 0.25,
    "editing_pattern": 0.15,
}

# Swipe behaviour thresholds
OPTIMAL_RIGHT_SWIPE_RATIO = (0.25, 0.50)
MASS_SWIPE_THRESHOLD = 0.85
MIN_SWIPE_EVAL_TIME_SECONDS = 1.5
PENALTY_MASS_SWIPING = -0.40

# Usage thresholds
OPTIMAL_SESSIONS_PER_DAY = (2, 5)
OPTIMAL_SESSION_DURATION_MINUTES = (5, 20)
INACTIVITY_PENALTY_HOURS = 72
BINGE_PENALTY_THRESHOLD_MINUTES = 45

# Messaging thresholds
OPTIMAL_FIRST_MESSAGE_DELAY_MINUTES = (5, 360)
OPTIMAL_RESPONSE_TIME_MINUTES = (5, 120)
MIN_MESSAGE_LENGTH = 15
OPTIMAL_MESSAGE_LENGTH = (20, 100)

# ---------------------------------------------------------------------------
# Popularity / ELO modelling
# ---------------------------------------------------------------------------

ELO_INITIAL_RATING = 1000
ELO_K_FACTOR = 32
ELO_NEW_ACCOUNT_BOOST = 200  # Temporary boost for new accounts
NEW_ACCOUNT_BOOST_DECAY_DAYS = 14

# Popularity signals and weights
POPULARITY_SIGNAL_WEIGHTS = {
    "like_to_view_ratio": 0.20,
    "match_to_like_ratio": 0.20,
    "conversation_success_rate": 0.15,
    "incoming_high_tier_interest": 0.15,
    "profile_dwell_time": 0.10,
    "super_like_received_rate": 0.10,
    "match_survival_rate": 0.10,
}

# ---------------------------------------------------------------------------
# Boost and penalty trigger thresholds
# ---------------------------------------------------------------------------

BOOST_TRIGGERS = {
    "new_account": {"magnitude": 0.40, "duration_days": 7},
    "verification_complete": {"magnitude": 0.15, "duration_days": 3},
    "new_high_quality_photos": {"magnitude": 0.20, "duration_days": 5},
    "major_profile_refresh": {"magnitude": 0.25, "duration_days": 5},
    "consistent_activity_increase": {"magnitude": 0.10, "duration_days": 7},
    "travel_location_change": {"magnitude": 0.30, "duration_days": 3},
    "popularity_spike": {"magnitude": 0.20, "duration_days": 3},
    "premium_subscription": {"magnitude": 0.15, "duration_days": 0},  # Ongoing
}

PENALTY_TRIGGERS = {
    "mass_swiping": {"magnitude": -0.30, "duration_days": 7},
    "spam_messaging": {"magnitude": -0.40, "duration_days": 14},
    "frequent_account_resets": {"magnitude": -0.50, "duration_days": 30},
    "excessive_profile_edits": {"magnitude": -0.15, "duration_days": 5},
    "long_inactivity": {"magnitude": -0.20, "duration_days": 7},
    "suspicious_device_location": {"magnitude": -0.35, "duration_days": 14},
    "high_unmatch_report_rate": {"magnitude": -0.45, "duration_days": 14},
}

# ---------------------------------------------------------------------------
# Re-evaluation trigger categories
# ---------------------------------------------------------------------------

REEVALUATION_TRIGGERS = {
    "major_profile_changes": [
        "new_photos_added",
        "bio_rewritten",
        "demographics_updated",
        "verification_changed",
    ],
    "behavioral_shifts": [
        "swipe_selectiveness_change",
        "messaging_quality_change",
        "activity_level_shift",
    ],
    "external_changes": [
        "geographic_relocation",
        "new_interests_tags",
        "social_account_linking",
    ],
}

# ---------------------------------------------------------------------------
# Marketplace dynamics
# ---------------------------------------------------------------------------

MARKETPLACE_FACTORS = {
    "gender_ratio_impact": 0.15,
    "local_density_impact": 0.20,
    "age_bracket_competition": 0.15,
    "seasonal_trend_impact": 0.10,
    "regional_preference_impact": 0.10,
}

# Typical male-to-female ratio on dating apps (used in supply/demand modelling)
DEFAULT_GENDER_RATIO_M_TO_F = 2.5

# Seasonal engagement multipliers (relative to baseline)
SEASONAL_MULTIPLIERS = {
    "january": 1.25,    # New Year's resolution effect
    "february": 1.30,   # Valentine's Day approach
    "march": 1.10,
    "april": 1.05,
    "may": 1.00,
    "june": 1.00,
    "july": 0.95,       # Summer travel
    "august": 0.95,
    "september": 1.15,  # Back-to-routine boost
    "october": 1.10,
    "november": 1.05,
    "december": 1.20,   # Holiday cuffing season
}

# Peak hours for activity (local time)
PEAK_ACTIVITY_HOURS = {
    "sunday": (19, 23),
    "monday": (20, 23),
    "tuesday": (20, 23),
    "wednesday": (20, 23),
    "thursday": (20, 23),
    "friday": (21, 24),
    "saturday": (20, 24),
}

# ---------------------------------------------------------------------------
# Desirability tier thresholds
# ---------------------------------------------------------------------------

TIER_THRESHOLDS = {
    "tier_1_low": (0.0, 0.15),
    "tier_2_below_avg": (0.15, 0.35),
    "tier_3_average": (0.35, 0.55),
    "tier_4_above_avg": (0.55, 0.75),
    "tier_5_high": (0.75, 0.90),
    "tier_6_top": (0.90, 1.0),
}
