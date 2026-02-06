"""
ELO-based rating simulation engine.

Simulates the hypothesised ELO-like rating system that Tinder uses
to match profiles of similar desirability. Provides tools for
modelling rating changes over time based on swipe interactions.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timedelta
from typing import Optional

import numpy as np

from config.defaults import (
    ELO_INITIAL_RATING,
    ELO_K_FACTOR,
    ELO_NEW_ACCOUNT_BOOST,
    NEW_ACCOUNT_BOOST_DECAY_DAYS,
)


@dataclass
class EloEvent:
    """A single ELO-affecting interaction event."""
    timestamp: datetime
    opponent_rating: float
    outcome: float  # 1.0 = win (liked by higher), 0.0 = loss (rejected by higher)
    rating_before: float
    rating_after: float
    rating_delta: float


@dataclass
class EloProfile:
    """An ELO-tracked profile with history."""
    profile_id: str
    current_rating: float = ELO_INITIAL_RATING
    peak_rating: float = ELO_INITIAL_RATING
    lowest_rating: float = ELO_INITIAL_RATING
    total_interactions: int = 0
    wins: int = 0
    losses: int = 0
    account_created: datetime = field(default_factory=datetime.utcnow)
    history: list[EloEvent] = field(default_factory=list)

    @property
    def win_rate(self) -> float:
        if self.total_interactions == 0:
            return 0.0
        return self.wins / self.total_interactions

    @property
    def rating_volatility(self) -> float:
        """Standard deviation of recent rating changes."""
        if len(self.history) < 5:
            return 0.0
        recent_deltas = [e.rating_delta for e in self.history[-50:]]
        return float(np.std(recent_deltas))

    @property
    def current_trend(self) -> str:
        if len(self.history) < 10:
            return "insufficient_data"
        recent = [e.rating_delta for e in self.history[-20:]]
        avg_delta = np.mean(recent)
        if avg_delta > 2:
            return "rising"
        elif avg_delta < -2:
            return "declining"
        return "stable"


class EloSimulator:
    """
    Simulates ELO-like rating dynamics.

    Models how a profile's rating changes through swipe interactions,
    accounting for opponent strength, new account boosts, and
    momentum effects.
    """

    def __init__(
        self,
        k_factor: float = ELO_K_FACTOR,
        initial_rating: float = ELO_INITIAL_RATING,
        new_account_boost: float = ELO_NEW_ACCOUNT_BOOST,
        boost_decay_days: float = NEW_ACCOUNT_BOOST_DECAY_DAYS,
    ):
        self.k_factor = k_factor
        self.initial_rating = initial_rating
        self.new_account_boost = new_account_boost
        self.boost_decay_days = boost_decay_days

    def expected_outcome(self, rating_a: float, rating_b: float) -> float:
        """
        Calculate expected outcome for player A against player B.

        Uses the standard ELO expected score formula.
        """
        return 1.0 / (1.0 + 10 ** ((rating_b - rating_a) / 400))

    def compute_k_factor(self, profile: EloProfile) -> float:
        """
        Compute dynamic K-factor based on profile state.

        New accounts get higher K-factor for faster calibration.
        Established accounts get lower K-factor for stability.
        """
        base_k = self.k_factor

        # Higher K for new accounts (faster calibration)
        if profile.total_interactions < 50:
            base_k *= 1.5
        elif profile.total_interactions < 200:
            base_k *= 1.2

        # Lower K for very established ratings (stability)
        if profile.total_interactions > 1000:
            base_k *= 0.8

        return base_k

    def apply_new_account_boost(self, profile: EloProfile) -> float:
        """Calculate the new account boost modifier."""
        age_days = (datetime.utcnow() - profile.account_created).total_seconds() / 86400
        if age_days >= self.boost_decay_days:
            return 0.0
        decay_factor = 1.0 - (age_days / self.boost_decay_days)
        return self.new_account_boost * decay_factor

    def process_interaction(
        self,
        profile: EloProfile,
        opponent_rating: float,
        outcome: float,
        timestamp: Optional[datetime] = None,
    ) -> EloEvent:
        """
        Process a single swipe interaction and update the rating.

        Args:
            profile: The profile being updated
            opponent_rating: Rating of the profile being evaluated
            outcome: 1.0 if mutual interest (match), 0.0 if one-sided
            timestamp: When the interaction occurred

        Returns:
            EloEvent with the rating change details
        """
        timestamp = timestamp or datetime.utcnow()

        expected = self.expected_outcome(profile.current_rating, opponent_rating)
        k = self.compute_k_factor(profile)
        delta = k * (outcome - expected)

        new_rating = profile.current_rating + delta

        # Apply new account boost
        boost = self.apply_new_account_boost(profile)
        new_rating += boost * 0.01  # Small per-interaction contribution

        # Floor/ceiling
        new_rating = max(200, min(2000, new_rating))

        event = EloEvent(
            timestamp=timestamp,
            opponent_rating=opponent_rating,
            outcome=outcome,
            rating_before=profile.current_rating,
            rating_after=new_rating,
            rating_delta=new_rating - profile.current_rating,
        )

        # Update profile
        profile.current_rating = new_rating
        profile.peak_rating = max(profile.peak_rating, new_rating)
        profile.lowest_rating = min(profile.lowest_rating, new_rating)
        profile.total_interactions += 1
        if outcome >= 0.5:
            profile.wins += 1
        else:
            profile.losses += 1
        profile.history.append(event)

        return event

    def simulate_session(
        self,
        profile: EloProfile,
        opponent_ratings: list[float],
        outcomes: list[float],
        session_start: Optional[datetime] = None,
    ) -> list[EloEvent]:
        """
        Simulate a series of interactions in a single session.

        Args:
            profile: The profile being simulated
            opponent_ratings: List of opponent ratings
            outcomes: List of outcomes (1.0=match, 0.0=no match)
            session_start: Start time for the session

        Returns:
            List of EloEvents from the session
        """
        if len(opponent_ratings) != len(outcomes):
            raise ValueError("opponent_ratings and outcomes must have same length")

        start = session_start or datetime.utcnow()
        events = []

        for i, (opp_rating, outcome) in enumerate(zip(opponent_ratings, outcomes)):
            ts = start + timedelta(seconds=i * 5)
            event = self.process_interaction(profile, opp_rating, outcome, ts)
            events.append(event)

        return events

    def simulate_days(
        self,
        profile: EloProfile,
        days: int,
        avg_swipes_per_day: int = 50,
        base_match_rate: float = 0.05,
        selectiveness: float = 0.35,
        opponent_rating_distribution: tuple[float, float] = (1000, 200),
    ) -> dict:
        """
        Simulate multiple days of activity.

        Args:
            profile: The profile being simulated
            days: Number of days to simulate
            avg_swipes_per_day: Average swipes per day
            base_match_rate: Base probability of mutual match
            selectiveness: Right-swipe ratio (lower = more selective)
            opponent_rating_distribution: Mean and std of opponent ratings

        Returns:
            Dictionary with simulation summary and daily snapshots
        """
        rng = np.random.default_rng()
        daily_snapshots = []
        all_events = []

        mean_rating, std_rating = opponent_rating_distribution

        for day in range(days):
            day_start = datetime.utcnow() + timedelta(days=day)
            n_swipes = int(rng.poisson(avg_swipes_per_day))

            # Generate opponent ratings
            opp_ratings = rng.normal(mean_rating, std_rating, n_swipes).clip(200, 2000)

            # Generate outcomes based on selectiveness and match rate
            outcomes = []
            right_swipes = 0
            for opp_r in opp_ratings:
                # Decide if we swipe right based on selectiveness
                if rng.random() < selectiveness:
                    right_swipes += 1
                    # Match probability depends on both ratings
                    match_prob = base_match_rate * self.expected_outcome(
                        profile.current_rating, opp_r
                    ) * 2  # Double because base already factors in
                    match_prob = min(match_prob, 0.5)
                    outcome = 1.0 if rng.random() < match_prob else 0.3
                else:
                    outcome = 0.0  # Left swipe = no interaction effect

                outcomes.append(outcome)

            # Filter to only right swipes for ELO processing
            right_indices = [
                i for i, o in enumerate(outcomes) if outcomes[i] > 0
            ]
            if right_indices:
                session_ratings = [opp_ratings[i] for i in right_indices]
                session_outcomes = [outcomes[i] for i in right_indices]
                events = self.simulate_session(
                    profile, session_ratings, session_outcomes, day_start
                )
                all_events.extend(events)

            daily_snapshots.append({
                "day": day + 1,
                "date": day_start.isoformat(),
                "swipes": n_swipes,
                "right_swipes": right_swipes,
                "selectiveness": right_swipes / n_swipes if n_swipes > 0 else 0,
                "rating": profile.current_rating,
                "trend": profile.current_trend,
            })

        return {
            "profile_id": profile.profile_id,
            "days_simulated": days,
            "final_rating": profile.current_rating,
            "peak_rating": profile.peak_rating,
            "lowest_rating": profile.lowest_rating,
            "total_interactions": profile.total_interactions,
            "win_rate": profile.win_rate,
            "rating_volatility": profile.rating_volatility,
            "trend": profile.current_trend,
            "daily_snapshots": daily_snapshots,
            "total_events": len(all_events),
        }

    def compare_strategies(
        self,
        strategies: dict[str, dict],
        days: int = 30,
        n_simulations: int = 10,
    ) -> dict:
        """
        Compare multiple behavioral strategies through simulation.

        Args:
            strategies: Dict mapping strategy name to params dict with keys:
                - selectiveness: float (0-1)
                - avg_swipes_per_day: int
                - base_match_rate: float
            days: Number of days per simulation
            n_simulations: Number of Monte Carlo runs per strategy

        Returns:
            Comparison results across all strategies
        """
        results = {}

        for name, params in strategies.items():
            strategy_ratings = []

            for _ in range(n_simulations):
                profile = EloProfile(
                    profile_id=f"sim_{name}",
                    current_rating=self.initial_rating,
                    peak_rating=self.initial_rating,
                    lowest_rating=self.initial_rating,
                )
                sim = self.simulate_days(
                    profile,
                    days=days,
                    avg_swipes_per_day=params.get("avg_swipes_per_day", 50),
                    base_match_rate=params.get("base_match_rate", 0.05),
                    selectiveness=params.get("selectiveness", 0.35),
                )
                strategy_ratings.append(sim["final_rating"])

            results[name] = {
                "avg_final_rating": float(np.mean(strategy_ratings)),
                "std_final_rating": float(np.std(strategy_ratings)),
                "min_rating": float(np.min(strategy_ratings)),
                "max_rating": float(np.max(strategy_ratings)),
                "median_rating": float(np.median(strategy_ratings)),
                "n_simulations": n_simulations,
                "params": params,
            }

        return results
