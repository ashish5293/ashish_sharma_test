"""
Pattern detection and correlation analysis module.

Identifies patterns in profile performance data, detects boost/penalty
events, and analyses correlations between variables and outcomes.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from typing import Any, Optional

import numpy as np
from scipy import stats as scipy_stats


@dataclass
class PatternEvent:
    """A detected pattern or anomaly event."""
    event_type: str
    timestamp: datetime
    description: str
    magnitude: float  # Impact size
    confidence: float  # 0-1 confidence level
    related_variables: list[str] = field(default_factory=list)
    recommended_action: Optional[str] = None


@dataclass
class CorrelationResult:
    """Result of a correlation analysis between two variables."""
    variable_a: str
    variable_b: str
    correlation: float
    p_value: float
    sample_size: int
    is_significant: bool
    direction: str  # "positive", "negative", "none"
    strength: str   # "weak", "moderate", "strong"
    interpretation: str = ""


@dataclass
class TrendAnalysis:
    """Result of a time-series trend analysis."""
    variable: str
    period_days: int
    trend_direction: str  # "rising", "stable", "declining"
    slope: float
    r_squared: float
    change_pct: float
    is_significant: bool
    forecast_7d: Optional[float] = None


class PatternDetector:
    """
    Detects patterns, anomalies, and correlations in performance data.

    Provides tools for:
    - Boost/penalty event detection
    - Variable correlation analysis
    - Trend analysis and forecasting
    - Anomaly detection in metrics
    """

    # ------------------------------------------------------------------
    # Boost/penalty event detection
    # ------------------------------------------------------------------

    def detect_boost_events(
        self,
        metric_history: list[float],
        timestamps: list[datetime],
        threshold_std: float = 2.0,
    ) -> list[PatternEvent]:
        """
        Detect likely boost events from metric history.

        A boost event is identified when a metric shows a sudden
        positive deviation beyond the normal variance.

        Args:
            metric_history: Time series of metric values
            timestamps: Corresponding timestamps
            threshold_std: Standard deviations for detection threshold

        Returns:
            List of detected boost events
        """
        if len(metric_history) < 10:
            return []

        events = []
        arr = np.array(metric_history)

        # Compute rolling statistics
        window = min(14, len(arr) // 3)
        for i in range(window, len(arr)):
            local_window = arr[max(0, i - window):i]
            mean = np.mean(local_window)
            std = np.std(local_window)

            if std > 0 and arr[i] > mean + threshold_std * std:
                magnitude = (arr[i] - mean) / std
                events.append(PatternEvent(
                    event_type="boost_detected",
                    timestamp=timestamps[i],
                    description=(
                        f"Metric spike detected: {arr[i]:.4f} vs rolling avg {mean:.4f} "
                        f"({magnitude:.1f} std devs above mean)"
                    ),
                    magnitude=float(magnitude),
                    confidence=min(0.5 + magnitude * 0.15, 0.95),
                    recommended_action="Identify what changed before this spike to replicate.",
                ))

        return events

    def detect_penalty_events(
        self,
        metric_history: list[float],
        timestamps: list[datetime],
        threshold_std: float = 2.0,
    ) -> list[PatternEvent]:
        """
        Detect likely penalty events from metric history.

        A penalty event is identified when a metric shows a sudden
        negative deviation beyond the normal variance.
        """
        if len(metric_history) < 10:
            return []

        events = []
        arr = np.array(metric_history)
        window = min(14, len(arr) // 3)

        for i in range(window, len(arr)):
            local_window = arr[max(0, i - window):i]
            mean = np.mean(local_window)
            std = np.std(local_window)

            if std > 0 and arr[i] < mean - threshold_std * std:
                magnitude = abs((arr[i] - mean) / std)
                events.append(PatternEvent(
                    event_type="penalty_detected",
                    timestamp=timestamps[i],
                    description=(
                        f"Metric drop detected: {arr[i]:.4f} vs rolling avg {mean:.4f} "
                        f"({magnitude:.1f} std devs below mean)"
                    ),
                    magnitude=float(magnitude),
                    confidence=min(0.5 + magnitude * 0.15, 0.95),
                    recommended_action="Review recent behavior changes that may have triggered a penalty.",
                ))

        return events

    # ------------------------------------------------------------------
    # Correlation analysis
    # ------------------------------------------------------------------

    def analyse_correlation(
        self,
        variable_a: str,
        variable_b: str,
        data_a: list[float],
        data_b: list[float],
        alpha: float = 0.05,
    ) -> CorrelationResult:
        """
        Analyse correlation between two variables.

        Uses Pearson correlation with significance testing.

        Args:
            variable_a: Name of first variable
            variable_b: Name of second variable
            data_a: Values of first variable
            data_b: Values of second variable
            alpha: Significance level

        Returns:
            CorrelationResult with full analysis
        """
        if len(data_a) != len(data_b):
            raise ValueError("Data arrays must have same length")
        if len(data_a) < 5:
            raise ValueError("Need at least 5 data points")

        a = np.array(data_a)
        b = np.array(data_b)

        corr, p_value = scipy_stats.pearsonr(a, b)

        is_significant = p_value < alpha

        # Direction
        if abs(corr) < 0.1:
            direction = "none"
        elif corr > 0:
            direction = "positive"
        else:
            direction = "negative"

        # Strength
        abs_corr = abs(corr)
        if abs_corr < 0.3:
            strength = "weak"
        elif abs_corr < 0.7:
            strength = "moderate"
        else:
            strength = "strong"

        interpretation = self._interpret_correlation(
            variable_a, variable_b, corr, strength, direction, is_significant
        )

        return CorrelationResult(
            variable_a=variable_a,
            variable_b=variable_b,
            correlation=float(corr),
            p_value=float(p_value),
            sample_size=len(data_a),
            is_significant=is_significant,
            direction=direction,
            strength=strength,
            interpretation=interpretation,
        )

    def analyse_all_correlations(
        self,
        variables: dict[str, list[float]],
        alpha: float = 0.05,
    ) -> list[CorrelationResult]:
        """
        Compute all pairwise correlations between variables.

        Args:
            variables: Dict mapping variable names to data arrays
            alpha: Significance level

        Returns:
            List of correlation results sorted by absolute correlation
        """
        names = list(variables.keys())
        results = []

        for i in range(len(names)):
            for j in range(i + 1, len(names)):
                try:
                    result = self.analyse_correlation(
                        names[i], names[j],
                        variables[names[i]], variables[names[j]],
                        alpha,
                    )
                    results.append(result)
                except ValueError:
                    continue

        results.sort(key=lambda r: abs(r.correlation), reverse=True)
        return results

    # ------------------------------------------------------------------
    # Trend analysis
    # ------------------------------------------------------------------

    def analyse_trend(
        self,
        variable: str,
        values: list[float],
        period_days: int = 30,
    ) -> TrendAnalysis:
        """
        Analyse the trend of a variable over time.

        Uses linear regression to determine trend direction and strength.

        Args:
            variable: Name of the variable
            values: Time-ordered values
            period_days: The time period covered

        Returns:
            TrendAnalysis with direction, slope, and forecast
        """
        if len(values) < 5:
            return TrendAnalysis(
                variable=variable,
                period_days=period_days,
                trend_direction="insufficient_data",
                slope=0.0,
                r_squared=0.0,
                change_pct=0.0,
                is_significant=False,
            )

        y = np.array(values)
        x = np.arange(len(y))

        slope, intercept, r_value, p_value, std_err = scipy_stats.linregress(x, y)
        r_squared = r_value ** 2

        # Determine direction
        if p_value < 0.05:
            if slope > 0:
                direction = "rising"
            elif slope < 0:
                direction = "declining"
            else:
                direction = "stable"
        else:
            direction = "stable"

        # Change percentage
        if values[0] != 0:
            change_pct = (values[-1] - values[0]) / values[0] * 100
        else:
            change_pct = 0.0

        # Forecast 7 days ahead
        forecast_point = len(values) + 7
        forecast_7d = float(intercept + slope * forecast_point)

        return TrendAnalysis(
            variable=variable,
            period_days=period_days,
            trend_direction=direction,
            slope=float(slope),
            r_squared=float(r_squared),
            change_pct=float(change_pct),
            is_significant=p_value < 0.05,
            forecast_7d=forecast_7d,
        )

    # ------------------------------------------------------------------
    # Anomaly detection
    # ------------------------------------------------------------------

    def detect_anomalies(
        self,
        values: list[float],
        timestamps: list[datetime],
        window_size: int = 14,
        threshold: float = 2.5,
    ) -> list[PatternEvent]:
        """
        Detect anomalous values using rolling z-score method.

        Args:
            values: Time series values
            timestamps: Corresponding timestamps
            window_size: Rolling window size
            threshold: Z-score threshold for anomaly detection

        Returns:
            List of detected anomaly events
        """
        if len(values) < window_size + 1:
            return []

        events = []
        arr = np.array(values)

        for i in range(window_size, len(arr)):
            window = arr[i - window_size:i]
            mean = np.mean(window)
            std = np.std(window)

            if std == 0:
                continue

            z_score = (arr[i] - mean) / std

            if abs(z_score) > threshold:
                direction = "above" if z_score > 0 else "below"
                events.append(PatternEvent(
                    event_type="anomaly",
                    timestamp=timestamps[i],
                    description=(
                        f"Anomalous value detected: {arr[i]:.4f} "
                        f"({abs(z_score):.1f} std devs {direction} rolling mean {mean:.4f})"
                    ),
                    magnitude=float(abs(z_score)),
                    confidence=min(0.5 + abs(z_score) * 0.1, 0.95),
                ))

        return events

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------

    @staticmethod
    def _interpret_correlation(
        var_a: str,
        var_b: str,
        corr: float,
        strength: str,
        direction: str,
        significant: bool,
    ) -> str:
        """Generate human-readable interpretation of correlation."""
        if not significant:
            return (
                f"No statistically significant correlation found between "
                f"{var_a} and {var_b} (r={corr:.3f})."
            )

        if direction == "none":
            return f"Negligible correlation between {var_a} and {var_b}."

        verb = "increases" if direction == "positive" else "decreases"
        return (
            f"There is a {strength} {direction} correlation between "
            f"{var_a} and {var_b} (r={corr:.3f}, p<0.05). "
            f"As {var_a} increases, {var_b} tends to {verb.lower()}."
        )
