"""
Experiment and A/B testing data models.

Defines structures for configuring, tracking, and evaluating
experiments within the research framework.
"""

from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Any, Optional

from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# Enumerations
# ---------------------------------------------------------------------------

class ExperimentStatus(str, Enum):
    PLANNED = "planned"
    RUNNING = "running"
    PAUSED = "paused"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class ExperimentCategory(str, Enum):
    PHOTO_ORDER = "photo_order"
    BIO_STYLE = "bio_style"
    SWIPE_SELECTIVENESS = "swipe_selectiveness"
    MESSAGING_STYLE = "messaging_style"
    ACTIVITY_FREQUENCY = "activity_frequency"
    PROFILE_REFRESH = "profile_refresh"
    BOOST_TIMING = "boost_timing"
    DEMOGRAPHIC_DISCLOSURE = "demographic_disclosure"


class StatisticalSignificance(str, Enum):
    NOT_SIGNIFICANT = "not_significant"
    MARGINALLY_SIGNIFICANT = "marginally_significant"  # p < 0.10
    SIGNIFICANT = "significant"                        # p < 0.05
    HIGHLY_SIGNIFICANT = "highly_significant"          # p < 0.01


# ---------------------------------------------------------------------------
# A/B test variant
# ---------------------------------------------------------------------------

class ABTestVariant(BaseModel):
    """A single variant in an A/B test."""

    variant_id: str
    variant_name: str
    description: str = ""
    is_control: bool = False

    # Configuration
    variable_changes: dict[str, Any] = Field(
        default_factory=dict,
        description="Key-value pairs describing what was changed in this variant",
    )

    # Observed metrics
    sample_size: int = 0
    duration_days: float = 0.0

    # Primary metrics
    match_rate: Optional[float] = None
    incoming_like_rate: Optional[float] = None
    reply_rate: Optional[float] = None
    visibility_estimate: Optional[float] = None

    # Additional metrics
    extra_metrics: dict[str, float] = Field(default_factory=dict)


# ---------------------------------------------------------------------------
# Experiment configuration
# ---------------------------------------------------------------------------

class ExperimentConfig(BaseModel):
    """
    Configuration for a research experiment.

    Defines what variable is being tested, the variants, duration,
    and success criteria.
    """

    experiment_id: str
    name: str
    description: str = ""
    category: ExperimentCategory
    hypothesis: str = ""

    # Timing
    planned_start: Optional[datetime] = None
    planned_end: Optional[datetime] = None
    planned_duration_days: int = 7
    min_sample_size: int = 100

    # Variables under test
    independent_variable: str = ""
    dependent_variables: list[str] = Field(default_factory=list)
    controlled_variables: list[str] = Field(default_factory=list)

    # Variants
    variants: list[ABTestVariant] = Field(default_factory=list)

    # Success criteria
    primary_success_metric: str = "match_rate"
    minimum_effect_size: float = Field(0.05, description="Minimum detectable difference")
    significance_level: float = Field(0.05, description="Alpha for statistical tests")

    status: ExperimentStatus = ExperimentStatus.PLANNED


# ---------------------------------------------------------------------------
# Experiment result
# ---------------------------------------------------------------------------

class ExperimentResult(BaseModel):
    """
    Results from a completed experiment.

    Contains statistical analysis, conclusions, and recommended actions.
    """

    experiment_id: str
    config: ExperimentConfig
    status: ExperimentStatus = ExperimentStatus.COMPLETED

    # Timing
    actual_start: Optional[datetime] = None
    actual_end: Optional[datetime] = None
    actual_duration_days: float = 0.0

    # Variants with results
    variants: list[ABTestVariant] = Field(default_factory=list)

    # Statistical analysis
    winning_variant_id: Optional[str] = None
    statistical_significance: StatisticalSignificance = StatisticalSignificance.NOT_SIGNIFICANT
    p_value: Optional[float] = None
    confidence_interval: Optional[tuple[float, float]] = None
    effect_size: Optional[float] = None

    # Primary metric comparison
    control_metric_value: Optional[float] = None
    treatment_metric_value: Optional[float] = None
    relative_improvement: Optional[float] = None

    # Conclusions
    conclusion: str = ""
    recommended_action: str = ""
    follow_up_experiments: list[str] = Field(default_factory=list)

    # Raw data reference
    raw_data_path: Optional[str] = None
    analysis_notebook_path: Optional[str] = None

    @property
    def is_conclusive(self) -> bool:
        """Whether the experiment produced a statistically significant result."""
        return self.statistical_significance in (
            StatisticalSignificance.SIGNIFICANT,
            StatisticalSignificance.HIGHLY_SIGNIFICANT,
        )
