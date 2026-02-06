"""
Experiment tracking and A/B testing framework.

Provides tools for designing, running, tracking, and analysing
experiments within the research framework.
"""

from __future__ import annotations

import json
import os
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any, Optional

import numpy as np
from scipy import stats

from models.experiment import (
    ABTestVariant,
    ExperimentCategory,
    ExperimentConfig,
    ExperimentResult,
    ExperimentStatus,
    StatisticalSignificance,
)


class ExperimentTracker:
    """
    Manages the lifecycle of research experiments.

    Handles experiment creation, data collection, statistical analysis,
    and result archival.
    """

    def __init__(self, data_dir: str = "./data/experiments"):
        self.data_dir = Path(data_dir)
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.experiments: dict[str, ExperimentConfig] = {}
        self.results: dict[str, ExperimentResult] = {}

    # ------------------------------------------------------------------
    # Experiment design
    # ------------------------------------------------------------------

    def create_experiment(
        self,
        name: str,
        category: ExperimentCategory,
        hypothesis: str,
        independent_variable: str,
        dependent_variables: list[str],
        variants: list[dict[str, Any]],
        duration_days: int = 7,
        min_sample_size: int = 100,
        primary_metric: str = "match_rate",
    ) -> ExperimentConfig:
        """
        Create a new experiment configuration.

        Args:
            name: Human-readable experiment name
            category: Category of the experiment
            hypothesis: The hypothesis being tested
            independent_variable: The variable being manipulated
            dependent_variables: Variables being measured
            variants: List of variant definitions
            duration_days: Planned duration
            min_sample_size: Minimum observations needed
            primary_metric: The main success metric

        Returns:
            ExperimentConfig object
        """
        exp_id = f"exp_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}_{name.lower().replace(' ', '_')[:30]}"

        variant_objects = []
        for i, v in enumerate(variants):
            variant_objects.append(ABTestVariant(
                variant_id=f"{exp_id}_v{i}",
                variant_name=v.get("name", f"Variant {i}"),
                description=v.get("description", ""),
                is_control=v.get("is_control", i == 0),
                variable_changes=v.get("changes", {}),
            ))

        config = ExperimentConfig(
            experiment_id=exp_id,
            name=name,
            category=category,
            hypothesis=hypothesis,
            independent_variable=independent_variable,
            dependent_variables=dependent_variables,
            variants=variant_objects,
            planned_duration_days=duration_days,
            min_sample_size=min_sample_size,
            primary_success_metric=primary_metric,
            status=ExperimentStatus.PLANNED,
        )

        self.experiments[exp_id] = config
        self._save_experiment(config)
        return config

    # ------------------------------------------------------------------
    # Data recording
    # ------------------------------------------------------------------

    def record_observation(
        self,
        experiment_id: str,
        variant_id: str,
        metrics: dict[str, float],
    ) -> None:
        """Record a single observation for a variant."""
        obs_file = self.data_dir / experiment_id / f"{variant_id}_observations.jsonl"
        obs_file.parent.mkdir(parents=True, exist_ok=True)

        observation = {
            "timestamp": datetime.utcnow().isoformat(),
            "variant_id": variant_id,
            "metrics": metrics,
        }

        with open(obs_file, "a") as f:
            f.write(json.dumps(observation) + "\n")

    def record_batch(
        self,
        experiment_id: str,
        variant_id: str,
        observations: list[dict[str, float]],
    ) -> None:
        """Record a batch of observations."""
        for obs in observations:
            self.record_observation(experiment_id, variant_id, obs)

    # ------------------------------------------------------------------
    # Statistical analysis
    # ------------------------------------------------------------------

    def analyse_experiment(
        self,
        experiment_id: str,
        control_data: list[float],
        treatment_data: list[float],
        alpha: float = 0.05,
    ) -> ExperimentResult:
        """
        Perform statistical analysis comparing control vs treatment.

        Uses a two-sample t-test for continuous metrics and provides
        confidence intervals and effect size estimates.

        Args:
            experiment_id: The experiment ID
            control_data: Observations from control variant
            treatment_data: Observations from treatment variant
            alpha: Significance level

        Returns:
            ExperimentResult with full statistical analysis
        """
        config = self.experiments.get(experiment_id)
        if not config:
            raise ValueError(f"Experiment {experiment_id} not found")

        control = np.array(control_data)
        treatment = np.array(treatment_data)

        # Two-sample t-test
        t_stat, p_value = stats.ttest_ind(control, treatment, equal_var=False)

        # Effect size (Cohen's d)
        pooled_std = np.sqrt(
            (np.std(control, ddof=1) ** 2 + np.std(treatment, ddof=1) ** 2) / 2
        )
        effect_size = (np.mean(treatment) - np.mean(control)) / pooled_std if pooled_std > 0 else 0

        # Confidence interval for the difference
        diff = np.mean(treatment) - np.mean(control)
        se = np.sqrt(np.var(control, ddof=1) / len(control) + np.var(treatment, ddof=1) / len(treatment))
        ci_margin = stats.t.ppf(1 - alpha / 2, df=min(len(control), len(treatment)) - 1) * se
        ci = (diff - ci_margin, diff + ci_margin)

        # Relative improvement
        control_mean = np.mean(control)
        relative_improvement = (
            (np.mean(treatment) - control_mean) / control_mean
            if control_mean != 0 else 0
        )

        # Significance classification
        if p_value < 0.01:
            significance = StatisticalSignificance.HIGHLY_SIGNIFICANT
        elif p_value < 0.05:
            significance = StatisticalSignificance.SIGNIFICANT
        elif p_value < 0.10:
            significance = StatisticalSignificance.MARGINALLY_SIGNIFICANT
        else:
            significance = StatisticalSignificance.NOT_SIGNIFICANT

        # Determine winner
        winning_variant = None
        if significance in (StatisticalSignificance.SIGNIFICANT, StatisticalSignificance.HIGHLY_SIGNIFICANT):
            if np.mean(treatment) > np.mean(control):
                winning_variant = "treatment"
            else:
                winning_variant = "control"

        # Build conclusion
        conclusion = self._generate_conclusion(
            config, control_mean, np.mean(treatment), p_value,
            effect_size, significance, winning_variant,
        )

        # Update variant metrics
        control_variant = ABTestVariant(
            variant_id="control",
            variant_name="Control",
            is_control=True,
            sample_size=len(control),
        )
        control_variant.extra_metrics = {
            "mean": float(np.mean(control)),
            "std": float(np.std(control, ddof=1)),
            "median": float(np.median(control)),
        }

        treatment_variant = ABTestVariant(
            variant_id="treatment",
            variant_name="Treatment",
            is_control=False,
            sample_size=len(treatment),
        )
        treatment_variant.extra_metrics = {
            "mean": float(np.mean(treatment)),
            "std": float(np.std(treatment, ddof=1)),
            "median": float(np.median(treatment)),
        }

        result = ExperimentResult(
            experiment_id=experiment_id,
            config=config,
            status=ExperimentStatus.COMPLETED,
            actual_start=config.planned_start,
            actual_end=datetime.utcnow(),
            variants=[control_variant, treatment_variant],
            winning_variant_id=winning_variant,
            statistical_significance=significance,
            p_value=float(p_value),
            confidence_interval=(float(ci[0]), float(ci[1])),
            effect_size=float(effect_size),
            control_metric_value=float(control_mean),
            treatment_metric_value=float(np.mean(treatment)),
            relative_improvement=float(relative_improvement),
            conclusion=conclusion,
        )

        self.results[experiment_id] = result
        self._save_result(result)
        return result

    def power_analysis(
        self,
        effect_size: float,
        alpha: float = 0.05,
        power: float = 0.80,
        ratio: float = 1.0,
    ) -> int:
        """
        Calculate required sample size per group for a two-sample t-test.

        Args:
            effect_size: Expected Cohen's d
            alpha: Significance level
            power: Desired statistical power
            ratio: Ratio of treatment to control group size

        Returns:
            Required sample size per group
        """
        z_alpha = stats.norm.ppf(1 - alpha / 2)
        z_beta = stats.norm.ppf(power)

        n = ((z_alpha + z_beta) ** 2 * (1 + 1 / ratio)) / (effect_size ** 2)
        return int(np.ceil(n))

    # ------------------------------------------------------------------
    # Pre-built experiment templates
    # ------------------------------------------------------------------

    def create_photo_order_experiment(self) -> ExperimentConfig:
        """Template: Test impact of photo ordering."""
        return self.create_experiment(
            name="Photo Order Impact",
            category=ExperimentCategory.PHOTO_ORDER,
            hypothesis="Leading with the highest-quality solo portrait increases match rate",
            independent_variable="first_photo_type",
            dependent_variables=["match_rate", "incoming_like_rate", "profile_dwell_time"],
            variants=[
                {
                    "name": "Control - Current Order",
                    "is_control": True,
                    "changes": {"photo_order": "current"},
                },
                {
                    "name": "Best Solo Portrait First",
                    "changes": {"photo_order": "best_portrait_first"},
                },
                {
                    "name": "Activity Photo First",
                    "changes": {"photo_order": "activity_first"},
                },
            ],
            primary_metric="match_rate",
        )

    def create_bio_style_experiment(self) -> ExperimentConfig:
        """Template: Test impact of bio writing style."""
        return self.create_experiment(
            name="Bio Style Impact",
            category=ExperimentCategory.BIO_STYLE,
            hypothesis="Humorous bios with conversation hooks increase reply rate",
            independent_variable="bio_style",
            dependent_variables=["match_rate", "reply_rate", "conversation_depth"],
            variants=[
                {
                    "name": "Control - Current Bio",
                    "is_control": True,
                    "changes": {"bio_style": "current"},
                },
                {
                    "name": "Humorous with Hooks",
                    "changes": {"bio_style": "humorous_hooks"},
                },
                {
                    "name": "Sincere and Direct",
                    "changes": {"bio_style": "sincere_direct"},
                },
                {
                    "name": "Minimal/Mysterious",
                    "changes": {"bio_style": "minimal"},
                },
            ],
            primary_metric="reply_rate",
        )

    def create_swipe_selectiveness_experiment(self) -> ExperimentConfig:
        """Template: Test impact of swipe selectiveness."""
        return self.create_experiment(
            name="Swipe Selectiveness Impact",
            category=ExperimentCategory.SWIPE_SELECTIVENESS,
            hypothesis="30-40% right swipe ratio optimises long-term match quality",
            independent_variable="right_swipe_ratio",
            dependent_variables=["match_rate", "match_quality", "visibility_score"],
            variants=[
                {
                    "name": "Low Selectiveness (60%)",
                    "changes": {"right_swipe_ratio": 0.60},
                },
                {
                    "name": "Moderate Selectiveness (40%)",
                    "is_control": True,
                    "changes": {"right_swipe_ratio": 0.40},
                },
                {
                    "name": "High Selectiveness (25%)",
                    "changes": {"right_swipe_ratio": 0.25},
                },
            ],
            primary_metric="match_rate",
            duration_days=14,
        )

    def create_activity_frequency_experiment(self) -> ExperimentConfig:
        """Template: Test impact of daily activity patterns."""
        return self.create_experiment(
            name="Activity Frequency Impact",
            category=ExperimentCategory.ACTIVITY_FREQUENCY,
            hypothesis="3-4 short daily sessions outperform 1 long session",
            independent_variable="session_pattern",
            dependent_variables=["visibility_score", "match_rate", "match_consistency"],
            variants=[
                {
                    "name": "Single Long Session",
                    "changes": {"sessions_per_day": 1, "session_minutes": 30},
                },
                {
                    "name": "3 Short Sessions",
                    "is_control": True,
                    "changes": {"sessions_per_day": 3, "session_minutes": 10},
                },
                {
                    "name": "5 Brief Sessions",
                    "changes": {"sessions_per_day": 5, "session_minutes": 5},
                },
            ],
            primary_metric="visibility_score",
            duration_days=14,
        )

    def create_messaging_style_experiment(self) -> ExperimentConfig:
        """Template: Test impact of messaging approach."""
        return self.create_experiment(
            name="Messaging Style Impact",
            category=ExperimentCategory.MESSAGING_STYLE,
            hypothesis="Personalised openers referencing bio/photos have higher reply rates",
            independent_variable="opener_style",
            dependent_variables=["reply_rate", "conversation_depth", "unmatch_rate"],
            variants=[
                {
                    "name": "Generic Greeting",
                    "changes": {"opener_style": "generic", "example": "Hey, how are you?"},
                },
                {
                    "name": "Personalised Reference",
                    "is_control": True,
                    "changes": {"opener_style": "personalised", "example": "I noticed you like hiking - what's your favourite trail?"},
                },
                {
                    "name": "Humorous Opener",
                    "changes": {"opener_style": "humorous", "example": "On a scale of 1-10, how much do you regret swiping right already?"},
                },
                {
                    "name": "Question-Based",
                    "changes": {"opener_style": "question", "example": "If you could travel anywhere tomorrow, where would you go?"},
                },
            ],
            primary_metric="reply_rate",
            duration_days=14,
        )

    def create_profile_refresh_experiment(self) -> ExperimentConfig:
        """Template: Test impact of profile refresh timing."""
        return self.create_experiment(
            name="Profile Refresh Timing",
            category=ExperimentCategory.PROFILE_REFRESH,
            hypothesis="Strategic photo rotation every 2-3 weeks triggers ranking re-evaluation",
            independent_variable="refresh_frequency",
            dependent_variables=["visibility_score", "match_rate", "incoming_like_rate"],
            variants=[
                {
                    "name": "No Refresh (Control)",
                    "is_control": True,
                    "changes": {"refresh_days": 0},
                },
                {
                    "name": "Weekly Refresh",
                    "changes": {"refresh_days": 7},
                },
                {
                    "name": "Bi-Weekly Refresh",
                    "changes": {"refresh_days": 14},
                },
                {
                    "name": "Monthly Refresh",
                    "changes": {"refresh_days": 30},
                },
            ],
            primary_metric="visibility_score",
            duration_days=60,
        )

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    def _generate_conclusion(
        self,
        config: ExperimentConfig,
        control_mean: float,
        treatment_mean: float,
        p_value: float,
        effect_size: float,
        significance: StatisticalSignificance,
        winner: Optional[str],
    ) -> str:
        """Generate a human-readable conclusion."""
        lines = [f"Experiment: {config.name}"]
        lines.append(f"Hypothesis: {config.hypothesis}")
        lines.append(f"Primary metric: {config.primary_success_metric}")
        lines.append(f"Control mean: {control_mean:.4f}")
        lines.append(f"Treatment mean: {treatment_mean:.4f}")
        lines.append(f"p-value: {p_value:.4f}")
        lines.append(f"Effect size (Cohen's d): {effect_size:.4f}")
        lines.append(f"Statistical significance: {significance.value}")

        if winner:
            direction = "higher" if treatment_mean > control_mean else "lower"
            lines.append(
                f"Conclusion: {winner.capitalize()} variant is significantly "
                f"{direction}. Recommend adopting {'treatment' if winner == 'treatment' else 'maintaining current'} approach."
            )
        else:
            lines.append(
                "Conclusion: No statistically significant difference detected. "
                "Consider extending the experiment or increasing sample size."
            )

        return "\n".join(lines)

    def _save_experiment(self, config: ExperimentConfig) -> None:
        """Save experiment config to disk."""
        exp_dir = self.data_dir / config.experiment_id
        exp_dir.mkdir(parents=True, exist_ok=True)
        with open(exp_dir / "config.json", "w") as f:
            f.write(config.model_dump_json(indent=2))

    def _save_result(self, result: ExperimentResult) -> None:
        """Save experiment result to disk."""
        exp_dir = self.data_dir / result.experiment_id
        exp_dir.mkdir(parents=True, exist_ok=True)
        with open(exp_dir / "result.json", "w") as f:
            f.write(result.model_dump_json(indent=2))

    def list_experiments(self) -> list[dict[str, Any]]:
        """List all tracked experiments with status."""
        summaries = []
        for exp_id, config in self.experiments.items():
            result = self.results.get(exp_id)
            summaries.append({
                "id": exp_id,
                "name": config.name,
                "category": config.category.value,
                "status": result.status.value if result else config.status.value,
                "significant": result.is_conclusive if result else None,
            })
        return summaries
