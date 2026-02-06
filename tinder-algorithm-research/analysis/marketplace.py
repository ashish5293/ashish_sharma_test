"""
Marketplace dynamics analysis module.

Models the supply/demand dynamics of the dating marketplace to understand
how external factors influence individual profile performance.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from typing import Optional

import numpy as np

from config.defaults import (
    DEFAULT_GENDER_RATIO_M_TO_F,
    MARKETPLACE_FACTORS,
    PEAK_ACTIVITY_HOURS,
    SEASONAL_MULTIPLIERS,
)


@dataclass
class MarketplaceContext:
    """Represents the current local marketplace conditions."""
    city: str = ""
    country: str = ""
    population_density: str = "medium"  # "low", "medium", "high"
    estimated_male_users: int = 0
    estimated_female_users: int = 0
    gender_ratio: float = DEFAULT_GENDER_RATIO_M_TO_F
    avg_male_age: float = 28.0
    age_bracket: str = "25-34"
    season: str = ""
    day_of_week: str = ""
    local_hour: int = 20
    is_peak_hour: bool = False
    competition_level: str = "medium"  # "low", "medium", "high", "very_high"


@dataclass
class MarketplaceAnalysis:
    """Results from marketplace analysis."""
    context: MarketplaceContext
    difficulty_score: float = 0.5  # 0=easy, 1=very competitive
    timing_score: float = 0.5     # How good the current timing is
    seasonal_multiplier: float = 1.0
    competition_index: float = 0.5
    opportunity_windows: list[str] = field(default_factory=list)
    strategic_insights: list[str] = field(default_factory=list)


class MarketplaceAnalyzer:
    """
    Analyses marketplace conditions to contextualize profile performance
    and identify strategic timing opportunities.
    """

    def analyse(self, context: MarketplaceContext) -> MarketplaceAnalysis:
        """
        Perform comprehensive marketplace analysis.

        Args:
            context: Current marketplace conditions

        Returns:
            MarketplaceAnalysis with strategic insights
        """
        difficulty = self._compute_difficulty(context)
        timing = self._compute_timing_score(context)
        seasonal = self._get_seasonal_multiplier(context.season)
        competition = self._compute_competition_index(context)
        windows = self._identify_opportunity_windows(context)
        insights = self._generate_insights(context, difficulty, timing, competition)

        return MarketplaceAnalysis(
            context=context,
            difficulty_score=difficulty,
            timing_score=timing,
            seasonal_multiplier=seasonal,
            competition_index=competition,
            opportunity_windows=windows,
            strategic_insights=insights,
        )

    def _compute_difficulty(self, ctx: MarketplaceContext) -> float:
        """Compute overall difficulty score for the marketplace."""
        score = 0.5

        # Gender ratio impact (higher M:F = harder for males)
        ratio_factor = min(ctx.gender_ratio / 4.0, 1.0)
        score = score * 0.5 + ratio_factor * 0.5

        # Population density (lower density = fewer options but also less competition)
        density_map = {"low": 0.6, "medium": 0.5, "high": 0.4}
        density_factor = density_map.get(ctx.population_density, 0.5)

        # Competition level
        comp_map = {"low": 0.3, "medium": 0.5, "high": 0.7, "very_high": 0.9}
        comp_factor = comp_map.get(ctx.competition_level, 0.5)

        score = 0.4 * ratio_factor + 0.3 * comp_factor + 0.3 * density_factor
        return min(max(score, 0.0), 1.0)

    def _compute_timing_score(self, ctx: MarketplaceContext) -> float:
        """Score current timing (0=worst, 1=best time to be active)."""
        score = 0.5

        # Peak hours
        if ctx.day_of_week and ctx.day_of_week.lower() in PEAK_ACTIVITY_HOURS:
            start, end = PEAK_ACTIVITY_HOURS[ctx.day_of_week.lower()]
            if start <= ctx.local_hour <= min(end, 24):
                score = 0.9
            elif abs(ctx.local_hour - start) <= 2:
                score = 0.7
            else:
                score = 0.4

        # Weekend boost
        if ctx.day_of_week and ctx.day_of_week.lower() in ("friday", "saturday", "sunday"):
            score = min(score + 0.1, 1.0)

        return score

    def _get_seasonal_multiplier(self, season: str) -> float:
        """Get the seasonal engagement multiplier."""
        month = season.lower() if season else ""
        return SEASONAL_MULTIPLIERS.get(month, 1.0)

    def _compute_competition_index(self, ctx: MarketplaceContext) -> float:
        """Compute competition index for the user's demographic bracket."""
        base = 0.5

        # Age bracket competition (25-34 is most competitive)
        age_competition = {
            "18-24": 0.5,
            "25-34": 0.8,
            "35-44": 0.6,
            "45+": 0.4,
        }
        age_factor = age_competition.get(ctx.age_bracket, 0.5)

        # Combine with gender ratio
        ratio_factor = min(ctx.gender_ratio / 3.0, 1.0)

        return 0.5 * age_factor + 0.5 * ratio_factor

    def _identify_opportunity_windows(self, ctx: MarketplaceContext) -> list[str]:
        """Identify optimal timing windows for activity."""
        windows = []

        # Seasonal opportunities
        high_season_months = [k for k, v in SEASONAL_MULTIPLIERS.items() if v >= 1.15]
        if ctx.season.lower() in high_season_months:
            windows.append(f"Current month ({ctx.season}) is a high-engagement period - maximize activity")

        # Daily peak windows
        windows.append("Sunday 7-11pm: Highest engagement window of the week")
        windows.append("Weekday evenings 8-11pm: Consistent high-activity period")
        windows.append("Friday/Saturday 9pm-midnight: Weekend peak engagement")

        # Strategic windows
        windows.append("Post-holiday periods (Jan, Sep): New user influx creates opportunities")
        windows.append("Valentine's week: Highest annual engagement - maximize profile quality before")

        return windows

    def _generate_insights(
        self,
        ctx: MarketplaceContext,
        difficulty: float,
        timing: float,
        competition: float,
    ) -> list[str]:
        """Generate strategic marketplace insights."""
        insights = []

        # Difficulty assessment
        if difficulty > 0.7:
            insights.append(
                f"High-difficulty marketplace (score: {difficulty:.2f}). "
                "Profile quality and behavioral optimization are critical for "
                "standing out. Focus on photo quality and engagement signals."
            )
        elif difficulty > 0.5:
            insights.append(
                f"Moderate-difficulty marketplace (score: {difficulty:.2f}). "
                "Consistent optimization across all factors will yield results."
            )
        else:
            insights.append(
                f"Lower-difficulty marketplace (score: {difficulty:.2f}). "
                "Standard optimization should produce good results."
            )

        # Gender ratio context
        if ctx.gender_ratio > 2.5:
            insights.append(
                f"Gender ratio ({ctx.gender_ratio:.1f}:1 M:F) is significantly "
                "skewed. Male profiles must differentiate strongly. "
                "Photo quality and selectiveness become even more important."
            )

        # Competition insights
        if competition > 0.6:
            insights.append(
                f"Age bracket ({ctx.age_bracket}) faces high competition "
                f"(index: {competition:.2f}). Consider age-appropriate photo "
                "and bio optimization strategies."
            )

        # Timing insights
        if timing > 0.7:
            insights.append(
                "Current timing is optimal for activity. Maximize engagement during "
                "peak hours for best visibility."
            )
        elif timing < 0.4:
            insights.append(
                "Current timing is sub-optimal. Schedule primary swiping sessions "
                "during evening peak hours for better exposure."
            )

        return insights

    def simulate_competition_scenarios(
        self,
        base_context: MarketplaceContext,
        profile_score: float,
        n_simulations: int = 1000,
    ) -> dict:
        """
        Simulate profile performance under different marketplace conditions.

        Args:
            base_context: Base marketplace conditions
            profile_score: Current desirability score
            n_simulations: Number of Monte Carlo simulations

        Returns:
            Simulation results across scenarios
        """
        rng = np.random.default_rng()
        scenarios = {}

        # Scenario 1: Current conditions
        current_matches = self._simulate_matches(
            profile_score, base_context.gender_ratio, base_context.competition_level,
            n_simulations, rng,
        )
        scenarios["current"] = {
            "avg_daily_matches": float(np.mean(current_matches)),
            "std_daily_matches": float(np.std(current_matches)),
            "percentile_25": float(np.percentile(current_matches, 25)),
            "percentile_75": float(np.percentile(current_matches, 75)),
        }

        # Scenario 2: Improved profile (+0.15 score)
        improved_matches = self._simulate_matches(
            min(profile_score + 0.15, 1.0), base_context.gender_ratio,
            base_context.competition_level, n_simulations, rng,
        )
        scenarios["profile_optimized"] = {
            "avg_daily_matches": float(np.mean(improved_matches)),
            "std_daily_matches": float(np.std(improved_matches)),
            "improvement_pct": float(
                (np.mean(improved_matches) - np.mean(current_matches))
                / np.mean(current_matches) * 100
            ) if np.mean(current_matches) > 0 else 0,
        }

        # Scenario 3: Peak timing
        peak_matches = self._simulate_matches(
            profile_score * 1.15, base_context.gender_ratio,
            base_context.competition_level, n_simulations, rng,
        )
        scenarios["peak_timing"] = {
            "avg_daily_matches": float(np.mean(peak_matches)),
            "improvement_pct": float(
                (np.mean(peak_matches) - np.mean(current_matches))
                / np.mean(current_matches) * 100
            ) if np.mean(current_matches) > 0 else 0,
        }

        return scenarios

    @staticmethod
    def _simulate_matches(
        score: float,
        gender_ratio: float,
        competition: str,
        n: int,
        rng: np.random.Generator,
    ) -> np.ndarray:
        """Simulate daily match counts based on score and marketplace conditions."""
        # Base match rate decreases with gender ratio
        base_rate = 0.10 / max(gender_ratio / 2.0, 1.0)

        # Adjust for competition
        comp_map = {"low": 1.3, "medium": 1.0, "high": 0.7, "very_high": 0.5}
        comp_mult = comp_map.get(competition, 1.0)

        # Score-based rate
        effective_rate = base_rate * comp_mult * (score ** 1.5)

        # Average matches per day (assuming ~50 exposures)
        avg_matches = effective_rate * 50

        return rng.poisson(max(avg_matches, 0.1), n)
