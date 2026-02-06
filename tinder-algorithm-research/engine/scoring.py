"""
Desirability scoring engine.

Implements the hypothesised multi-factor desirability scoring model that
approximates Tinder's internal ranking algorithm. The engine computes
component scores for each factor and combines them into a composite
desirability score and estimated tier placement.
"""

from __future__ import annotations

from datetime import datetime
from typing import Optional

import numpy as np

from config.defaults import (
    BIO_SCORING_WEIGHTS,
    BOOST_TRIGGERS,
    DESIRABILITY_WEIGHTS,
    MAX_PHOTO_FRESHNESS_DAYS,
    MIN_PHOTO_COUNT,
    OPTIMAL_BIO_LENGTH_WORDS,
    OPTIMAL_PHOTO_COUNT,
    OPTIMAL_RIGHT_SWIPE_RATIO,
    OPTIMAL_SESSIONS_PER_DAY,
    OPTIMAL_SESSION_DURATION_MINUTES,
    PENALTY_TRIGGERS,
    PHOTO_SCORING_WEIGHTS,
    POPULARITY_SIGNAL_WEIGHTS,
    PROFILE_QUALITY_WEIGHTS,
    SPAM_PENALTY,
    TIER_THRESHOLDS,
)
from models.behavior import (
    AppUsageBehavior,
    MessagingBehavior,
    ProfileEditBehavior,
    SwipeBehavior,
    TrustSignals,
)
from models.metrics import (
    DesirabilityScore,
    DesirabilityTier,
    ExposureMetrics,
    MatchingMetrics,
    EngagementMetrics,
    TrendDirection,
)
from models.profile import ProfileData


class DesirabilityScorer:
    """
    Computes the composite desirability score from profile and behavioral data.

    The scorer implements a weighted multi-factor model with the following
    major components:

    1. Profile Quality (completeness, verification, tags)
    2. Photo Quality (count, quality, diversity, freshness)
    3. Bio Quality (length, readability, humor, hooks)
    4. Behavioral Score (swipe patterns, usage habits, messaging)
    5. Interaction Success (match rates, reply rates, retention)
    6. Trust/Credibility (verification, device, account age)
    7. Activity Consistency (daily patterns, streaks)
    8. Popularity Momentum (trend direction, velocity)
    """

    def __init__(
        self,
        weights: Optional[dict[str, float]] = None,
    ):
        self.weights = weights or DESIRABILITY_WEIGHTS
        self._validate_weights()

    def _validate_weights(self) -> None:
        total = sum(self.weights.values())
        if not (0.99 <= total <= 1.01):
            raise ValueError(
                f"Desirability weights must sum to ~1.0, got {total:.4f}"
            )

    # ------------------------------------------------------------------
    # Component scorers
    # ------------------------------------------------------------------

    def score_profile_quality(self, profile: ProfileData) -> float:
        """Score the overall profile quality and completeness."""
        w = PROFILE_QUALITY_WEIGHTS

        completeness = profile.profile_completeness_score
        verification = 1.0 if profile.demographics.verification_status.value == "verified" else 0.0

        photo_count = profile.photos.total_count
        if photo_count >= OPTIMAL_PHOTO_COUNT:
            photo_score = 1.0
        elif photo_count >= MIN_PHOTO_COUNT:
            photo_score = photo_count / OPTIMAL_PHOTO_COUNT
        else:
            photo_score = photo_count / OPTIMAL_PHOTO_COUNT * 0.5

        bio_score = 1.0 if profile.bio.has_bio else 0.0

        social_links = 0.0
        if profile.demographics.linked_instagram:
            social_links += 0.6
        if profile.demographics.linked_spotify:
            social_links += 0.4

        tags_score = min(len(profile.demographics.lifestyle_tags) / 5, 1.0)

        return (
            w["completeness"] * completeness
            + w["verification"] * verification
            + w["photo_count_optimal"] * photo_score
            + w["bio_present"] * bio_score
            + w["social_links"] * social_links
            + w["lifestyle_tags"] * tags_score
        )

    def score_photo_quality(self, profile: ProfileData) -> float:
        """Score photo quality and optimality."""
        w = PHOTO_SCORING_WEIGHTS
        photos = profile.photos

        if photos.total_count == 0:
            return 0.0

        # Count score
        if photos.total_count >= OPTIMAL_PHOTO_COUNT:
            count_score = 1.0
        else:
            count_score = photos.total_count / OPTIMAL_PHOTO_COUNT

        quality_avg = photos.avg_quality_score

        # First photo quality
        first_photo_quality = 0.5
        if photos.photos:
            first = next((p for p in photos.photos if p.position == 1), None)
            if first:
                quality_map = {"low": 0.2, "medium": 0.5, "high": 0.8, "professional": 1.0}
                first_photo_quality = quality_map.get(first.quality.value, 0.5)
                if first.has_clear_face:
                    first_photo_quality = min(first_photo_quality + 0.1, 1.0)

        diversity = photos.activity_diversity_score
        clear_face = 1.0 if photos.has_clear_face_first else 0.5

        # Freshness
        freshness = 0.5
        if photos.refresh_frequency_days is not None:
            if photos.refresh_frequency_days <= MAX_PHOTO_FRESHNESS_DAYS:
                freshness = 1.0
            else:
                freshness = max(0.2, 1.0 - (photos.refresh_frequency_days - MAX_PHOTO_FRESHNESS_DAYS) / 365)

        return (
            w["count_score"] * count_score
            + w["quality_avg"] * quality_avg
            + w["first_photo_quality"] * first_photo_quality
            + w["diversity"] * diversity
            + w["clear_face"] * clear_face
            + w["freshness"] * freshness
        )

    def score_bio_quality(self, profile: ProfileData) -> float:
        """Score bio text quality."""
        w = BIO_SCORING_WEIGHTS
        bio = profile.bio

        if not bio.has_bio:
            return w["has_bio"] * 0.0  # Only partial penalty

        has_bio_score = 1.0

        # Length optimality
        min_words, max_words = OPTIMAL_BIO_LENGTH_WORDS
        if min_words <= bio.word_count <= max_words:
            length_score = 1.0
        elif bio.word_count < min_words:
            length_score = bio.word_count / min_words
        else:
            length_score = max(0.5, 1.0 - (bio.word_count - max_words) / 100)

        readability = bio.readability_score
        humor = bio.humor_score
        originality = bio.originality_score
        hooks = 1.0 if bio.has_conversation_hooks else 0.0

        sentiment_map = {
            "very_negative": 0.1,
            "negative": 0.3,
            "neutral": 0.5,
            "positive": 0.8,
            "very_positive": 1.0,
        }
        sentiment = sentiment_map.get(bio.sentiment.value, 0.5)

        score = (
            w["has_bio"] * has_bio_score
            + w["length_optimal"] * length_score
            + w["readability"] * readability
            + w["humor"] * humor
            + w["originality"] * originality
            + w["conversation_hooks"] * hooks
            + w["positive_sentiment"] * sentiment
        )

        # Spam penalty
        if bio.contains_spam_patterns:
            score = max(0.0, score + SPAM_PENALTY)

        return score

    def score_behavioral(
        self,
        swipe: Optional[SwipeBehavior] = None,
        usage: Optional[AppUsageBehavior] = None,
        messaging: Optional[MessagingBehavior] = None,
        editing: Optional[ProfileEditBehavior] = None,
    ) -> float:
        """Score aggregate behavioral signals."""
        from config.defaults import BEHAVIORAL_WEIGHTS

        w = BEHAVIORAL_WEIGHTS
        scores = {}

        # Swipe selectiveness
        if swipe:
            lo, hi = OPTIMAL_RIGHT_SWIPE_RATIO
            if lo <= swipe.right_swipe_ratio <= hi:
                scores["swipe_selectiveness"] = 1.0
            elif swipe.right_swipe_ratio < lo:
                scores["swipe_selectiveness"] = swipe.right_swipe_ratio / lo
            else:
                scores["swipe_selectiveness"] = max(0.0, 1.0 - (swipe.right_swipe_ratio - hi) / (1.0 - hi))

            if swipe.is_mass_swiping:
                scores["swipe_selectiveness"] = max(0.0, scores["swipe_selectiveness"] - 0.4)

            # Swipe timing
            scores["swipe_timing"] = min(swipe.avg_time_per_swipe_seconds / 3.0, 1.0)
        else:
            scores["swipe_selectiveness"] = 0.5
            scores["swipe_timing"] = 0.5

        # Usage consistency
        if usage:
            lo_s, hi_s = OPTIMAL_SESSIONS_PER_DAY
            lo_d, hi_d = OPTIMAL_SESSION_DURATION_MINUTES

            session_freq_score = 0.5
            if lo_s <= usage.avg_sessions_per_day <= hi_s:
                session_freq_score = 1.0
            elif usage.avg_sessions_per_day < lo_s:
                session_freq_score = usage.avg_sessions_per_day / lo_s
            else:
                session_freq_score = max(0.3, 1.0 - (usage.avg_sessions_per_day - hi_s) / 10)

            duration_score = 0.5
            if lo_d <= usage.avg_session_duration_minutes <= hi_d:
                duration_score = 1.0
            elif usage.avg_session_duration_minutes < lo_d:
                duration_score = usage.avg_session_duration_minutes / lo_d
            else:
                duration_score = max(0.3, 1.0 - (usage.avg_session_duration_minutes - hi_d) / 60)

            scores["usage_consistency"] = (
                0.4 * session_freq_score
                + 0.3 * duration_score
                + 0.3 * usage.activity_consistency_score
            )
        else:
            scores["usage_consistency"] = 0.5

        # Messaging quality
        if messaging:
            scores["messaging_quality"] = 1.0 if messaging.is_high_quality_messaging else 0.4
            if messaging.reply_rate > 0:
                scores["messaging_quality"] = (
                    0.5 * scores["messaging_quality"]
                    + 0.3 * messaging.reply_rate
                    + 0.2 * (1.0 - messaging.unmatch_rate)
                )
        else:
            scores["messaging_quality"] = 0.5

        # Editing pattern
        if editing:
            if editing.is_excessive_editing:
                scores["editing_pattern"] = 0.2
            elif editing.total_edits == 0:
                scores["editing_pattern"] = 0.4  # Stale profile
            else:
                scores["editing_pattern"] = 0.7
                if editing.edit_triggered_boost:
                    scores["editing_pattern"] = 1.0
        else:
            scores["editing_pattern"] = 0.5

        total = sum(w[k] * scores.get(k, 0.5) for k in w)
        return min(total, 1.0)

    def score_interaction_success(
        self,
        matching: Optional[MatchingMetrics] = None,
        engagement: Optional[EngagementMetrics] = None,
    ) -> float:
        """Score based on actual interaction outcomes."""
        if not matching and not engagement:
            return 0.5

        score = 0.0
        if matching:
            match_factor = min(matching.match_rate / 0.15, 1.0)
            quality_factor = matching.high_tier_match_ratio
            score += 0.5 * (0.6 * match_factor + 0.4 * quality_factor)
        else:
            score += 0.25

        if engagement:
            reply_factor = engagement.message_reply_rate
            retention_factor = engagement.match_retention_rate
            score += 0.5 * (0.5 * reply_factor + 0.5 * retention_factor)
        else:
            score += 0.25

        return min(score, 1.0)

    def score_trust_credibility(self, trust: Optional[TrustSignals] = None) -> float:
        """Score account trustworthiness."""
        if not trust:
            return 0.5

        tier_map = {"high": 1.0, "medium": 0.6, "low": 0.3}
        return tier_map.get(trust.trust_tier, 0.5)

    def score_activity_consistency(
        self,
        usage: Optional[AppUsageBehavior] = None,
    ) -> float:
        """Score activity consistency and regularity."""
        if not usage:
            return 0.5

        streak_score = min(usage.daily_activity_streak / 14, 1.0)
        consistency = usage.activity_consistency_score
        recency = 1.0 if usage.days_since_last_activity <= 1 else max(0.2, 1.0 - usage.days_since_last_activity / 14)

        return 0.3 * streak_score + 0.4 * consistency + 0.3 * recency

    def score_popularity_momentum(
        self,
        exposure: Optional[ExposureMetrics] = None,
        matching: Optional[MatchingMetrics] = None,
        previous_score: Optional[DesirabilityScore] = None,
    ) -> float:
        """Score recent popularity trends."""
        score = 0.5

        if exposure:
            score = 0.3 * exposure.visibility_score + 0.7 * score

        if matching:
            trend_multiplier = {
                TrendDirection.RISING: 1.3,
                TrendDirection.STABLE: 1.0,
                TrendDirection.DECLINING: 0.7,
            }
            mult = trend_multiplier.get(matching.match_rate_trend, 1.0)
            score *= mult

        if previous_score:
            prev_trend = previous_score.score_7d_trend
            if prev_trend == TrendDirection.RISING:
                score = min(score * 1.15, 1.0)
            elif prev_trend == TrendDirection.DECLINING:
                score *= 0.85

        return min(max(score, 0.0), 1.0)

    # ------------------------------------------------------------------
    # Boost / penalty detection
    # ------------------------------------------------------------------

    def detect_active_boosts(
        self,
        profile: ProfileData,
        trust: Optional[TrustSignals] = None,
        editing: Optional[ProfileEditBehavior] = None,
    ) -> tuple[float, list[str]]:
        """Detect active boost conditions and return multiplier + reasons."""
        multiplier = 1.0
        reasons = []

        if trust:
            if trust.account_age_days <= 14:
                boost = BOOST_TRIGGERS["new_account"]["magnitude"]
                decay = max(0, 1.0 - trust.account_age_days / 14)
                multiplier += boost * decay
                reasons.append(f"new_account_boost (+{boost * decay:.2f})")

            if trust.is_verified and trust.account_age_days <= 3:
                boost = BOOST_TRIGGERS["verification_complete"]["magnitude"]
                multiplier += boost
                reasons.append(f"verification_boost (+{boost:.2f})")

            if trust.has_active_subscription:
                boost = BOOST_TRIGGERS["premium_subscription"]["magnitude"]
                multiplier += boost
                reasons.append(f"premium_boost (+{boost:.2f})")

        if editing and editing.edit_triggered_boost:
            boost = BOOST_TRIGGERS["major_profile_refresh"]["magnitude"]
            multiplier += boost
            reasons.append(f"profile_refresh_boost (+{boost:.2f})")

        return multiplier, reasons

    def detect_active_penalties(
        self,
        swipe: Optional[SwipeBehavior] = None,
        usage: Optional[AppUsageBehavior] = None,
        messaging: Optional[MessagingBehavior] = None,
        trust: Optional[TrustSignals] = None,
        editing: Optional[ProfileEditBehavior] = None,
    ) -> tuple[float, list[str]]:
        """Detect active penalty conditions and return multiplier + reasons."""
        multiplier = 1.0
        reasons = []

        if swipe and swipe.is_mass_swiping:
            penalty = abs(PENALTY_TRIGGERS["mass_swiping"]["magnitude"])
            multiplier *= (1.0 - penalty)
            reasons.append(f"mass_swiping_penalty (-{penalty:.2f})")

        if messaging and messaging.reported_count > 0:
            penalty = abs(PENALTY_TRIGGERS["spam_messaging"]["magnitude"])
            multiplier *= (1.0 - penalty)
            reasons.append(f"spam_report_penalty (-{penalty:.2f})")

        if trust:
            if trust.account_reset_count >= 3:
                penalty = abs(PENALTY_TRIGGERS["frequent_account_resets"]["magnitude"])
                multiplier *= (1.0 - penalty)
                reasons.append(f"frequent_resets_penalty (-{penalty:.2f})")

            if trust.uses_vpn:
                penalty = abs(PENALTY_TRIGGERS["suspicious_device_location"]["magnitude"])
                multiplier *= (1.0 - penalty * 0.5)
                reasons.append(f"vpn_penalty (-{penalty * 0.5:.2f})")

        if usage and usage.longest_inactivity_gap_hours > 72:
            penalty = abs(PENALTY_TRIGGERS["long_inactivity"]["magnitude"])
            multiplier *= (1.0 - penalty)
            reasons.append(f"inactivity_penalty (-{penalty:.2f})")

        if editing and editing.is_excessive_editing:
            penalty = abs(PENALTY_TRIGGERS["excessive_edits"]["magnitude"])
            multiplier *= (1.0 - penalty)
            reasons.append(f"excessive_edits_penalty (-{penalty:.2f})")

        if messaging and messaging.unmatch_rate > 0.4:
            penalty = abs(PENALTY_TRIGGERS["high_unmatch_report_rate"]["magnitude"])
            multiplier *= (1.0 - penalty)
            reasons.append(f"high_unmatch_penalty (-{penalty:.2f})")

        return max(multiplier, 0.1), reasons

    # ------------------------------------------------------------------
    # Tier classification
    # ------------------------------------------------------------------

    @staticmethod
    def classify_tier(score: float) -> DesirabilityTier:
        """Map composite score to desirability tier."""
        for tier_name, (lo, hi) in TIER_THRESHOLDS.items():
            if lo <= score < hi:
                return DesirabilityTier(tier_name)
        return DesirabilityTier.TIER_3_AVERAGE

    # ------------------------------------------------------------------
    # Main scoring pipeline
    # ------------------------------------------------------------------

    def compute_score(
        self,
        profile: ProfileData,
        swipe: Optional[SwipeBehavior] = None,
        usage: Optional[AppUsageBehavior] = None,
        messaging: Optional[MessagingBehavior] = None,
        editing: Optional[ProfileEditBehavior] = None,
        trust: Optional[TrustSignals] = None,
        exposure: Optional[ExposureMetrics] = None,
        matching: Optional[MatchingMetrics] = None,
        engagement: Optional[EngagementMetrics] = None,
        previous_score: Optional[DesirabilityScore] = None,
    ) -> DesirabilityScore:
        """
        Compute the full desirability score from all available data.

        Returns a DesirabilityScore object with all component scores,
        composite score, tier classification, and active modifiers.
        """

        # Compute component scores
        profile_quality = self.score_profile_quality(profile)
        photo_quality = self.score_photo_quality(profile)
        bio_quality = self.score_bio_quality(profile)
        behavioral = self.score_behavioral(swipe, usage, messaging, editing)
        interaction = self.score_interaction_success(matching, engagement)
        trust_score = self.score_trust_credibility(trust)
        consistency = self.score_activity_consistency(usage)
        momentum = self.score_popularity_momentum(exposure, matching, previous_score)

        # Weighted composite
        composite = (
            self.weights["profile_quality"] * profile_quality
            + self.weights["photo_quality"] * photo_quality
            + self.weights["bio_quality"] * bio_quality
            + self.weights["behavioral_score"] * behavioral
            + self.weights["interaction_success"] * interaction
            + self.weights["trust_credibility"] * trust_score
            + self.weights["activity_consistency"] * consistency
            + self.weights["popularity_momentum"] * momentum
        )
        composite = min(max(composite, 0.0), 1.0)

        # Detect modifiers
        boost_mult, boost_reasons = self.detect_active_boosts(profile, trust, editing)
        penalty_mult, penalty_reasons = self.detect_active_penalties(
            swipe, usage, messaging, trust, editing
        )

        # Tier classification (on raw composite, before modifiers)
        tier = self.classify_tier(composite)

        # ELO approximation
        from config.defaults import ELO_INITIAL_RATING
        elo = ELO_INITIAL_RATING + (composite - 0.5) * 600

        if previous_score:
            elo = 0.7 * elo + 0.3 * previous_score.estimated_elo

        # Determine trend
        trend_7d = TrendDirection.STABLE
        trend_30d = TrendDirection.STABLE
        if previous_score:
            diff = composite - previous_score.composite_score
            if diff > 0.03:
                trend_7d = TrendDirection.RISING
            elif diff < -0.03:
                trend_7d = TrendDirection.DECLINING

        return DesirabilityScore(
            timestamp=datetime.utcnow(),
            profile_quality_score=round(profile_quality, 4),
            photo_quality_score=round(photo_quality, 4),
            bio_quality_score=round(bio_quality, 4),
            behavioral_score=round(behavioral, 4),
            interaction_success_score=round(interaction, 4),
            trust_credibility_score=round(trust_score, 4),
            activity_consistency_score=round(consistency, 4),
            popularity_momentum_score=round(momentum, 4),
            composite_score=round(composite, 4),
            estimated_tier=tier,
            estimated_elo=round(elo, 1),
            score_7d_trend=trend_7d,
            score_30d_trend=trend_30d,
            active_boost_multiplier=round(boost_mult, 4),
            active_penalty_multiplier=round(penalty_mult, 4),
        )
