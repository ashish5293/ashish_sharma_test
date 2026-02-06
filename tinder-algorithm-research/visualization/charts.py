"""
Visualization and reporting module.

Generates charts, dashboards, and formatted reports for the research
framework outputs.
"""

from __future__ import annotations

import os
from datetime import datetime
from pathlib import Path
from typing import Any, Optional

import matplotlib
matplotlib.use("Agg")  # Non-interactive backend
import matplotlib.pyplot as plt
import matplotlib.gridspec as gridspec
import numpy as np
import seaborn as sns


# Set consistent style
sns.set_theme(style="whitegrid", palette="husl")
plt.rcParams.update({
    "figure.figsize": (12, 8),
    "font.size": 11,
    "axes.titlesize": 14,
    "axes.labelsize": 12,
})


class ResearchVisualizer:
    """
    Creates visualizations for research data and analysis results.
    """

    def __init__(self, output_dir: str = "./output/charts"):
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(parents=True, exist_ok=True)

    # ------------------------------------------------------------------
    # Score breakdown chart
    # ------------------------------------------------------------------

    def plot_score_breakdown(
        self,
        component_scores: dict[str, float],
        composite_score: float,
        tier: str,
        title: str = "Desirability Score Breakdown",
        filename: str = "score_breakdown.png",
    ) -> str:
        """
        Create a radar/bar chart showing score component breakdown.

        Args:
            component_scores: Dict of component name -> score (0-1)
            composite_score: Overall composite score
            tier: Current tier classification
            title: Chart title
            filename: Output filename

        Returns:
            Path to saved chart
        """
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(16, 7))

        # Bar chart
        names = list(component_scores.keys())
        values = list(component_scores.values())
        colors = sns.color_palette("husl", len(names))

        bars = ax1.barh(names, values, color=colors, edgecolor="white", linewidth=0.5)
        ax1.set_xlim(0, 1.0)
        ax1.set_xlabel("Score (0-1)")
        ax1.set_title("Component Scores")

        for bar, val in zip(bars, values):
            ax1.text(
                val + 0.02, bar.get_y() + bar.get_height() / 2,
                f"{val:.2f}", va="center", fontsize=10,
            )

        # Gauge-style composite score
        theta = np.linspace(0, np.pi, 100)
        ax2.plot(np.cos(theta), np.sin(theta), "lightgray", linewidth=15, solid_capstyle="round")

        # Color zones
        zones = [
            (0.0, 0.35, "#ff4444"),   # Low
            (0.35, 0.55, "#ffaa00"),   # Average
            (0.55, 0.75, "#44bb44"),   # Above average
            (0.75, 1.0, "#2288ff"),    # High
        ]
        for lo, hi, color in zones:
            t = np.linspace(np.pi * (1 - hi), np.pi * (1 - lo), 50)
            ax2.plot(np.cos(t), np.sin(t), color=color, linewidth=12, solid_capstyle="butt")

        # Needle
        angle = np.pi * (1 - composite_score)
        ax2.annotate(
            "", xy=(0.85 * np.cos(angle), 0.85 * np.sin(angle)),
            xytext=(0, 0),
            arrowprops=dict(arrowstyle="->", lw=2.5, color="black"),
        )
        ax2.plot(0, 0, "ko", markersize=8)

        ax2.set_xlim(-1.3, 1.3)
        ax2.set_ylim(-0.2, 1.3)
        ax2.set_aspect("equal")
        ax2.axis("off")
        ax2.set_title(f"Composite: {composite_score:.3f} | Tier: {tier}", fontsize=14)

        fig.suptitle(title, fontsize=16, fontweight="bold")
        plt.tight_layout()

        path = self.output_dir / filename
        fig.savefig(path, dpi=150, bbox_inches="tight")
        plt.close(fig)
        return str(path)

    # ------------------------------------------------------------------
    # ELO history chart
    # ------------------------------------------------------------------

    def plot_elo_history(
        self,
        daily_snapshots: list[dict],
        title: str = "ELO Rating History",
        filename: str = "elo_history.png",
    ) -> str:
        """
        Plot ELO rating over time with volume annotations.

        Args:
            daily_snapshots: List of daily snapshot dicts from ELO simulator
            title: Chart title
            filename: Output filename

        Returns:
            Path to saved chart
        """
        fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(14, 9), height_ratios=[3, 1], sharex=True)

        days = [s["day"] for s in daily_snapshots]
        ratings = [s["rating"] for s in daily_snapshots]
        swipes = [s["swipes"] for s in daily_snapshots]

        # Rating line
        ax1.plot(days, ratings, "b-", linewidth=2, label="ELO Rating")
        ax1.fill_between(days, min(ratings) - 20, ratings, alpha=0.1, color="blue")
        ax1.axhline(y=1000, color="gray", linestyle="--", alpha=0.5, label="Baseline (1000)")
        ax1.set_ylabel("ELO Rating")
        ax1.set_title(title, fontsize=14, fontweight="bold")
        ax1.legend(loc="upper left")

        # Add trend annotation
        if len(ratings) >= 2:
            trend = ratings[-1] - ratings[0]
            color = "green" if trend > 0 else "red" if trend < 0 else "gray"
            ax1.annotate(
                f"Net change: {trend:+.1f}",
                xy=(days[-1], ratings[-1]),
                xytext=(-80, 20), textcoords="offset points",
                fontsize=11, color=color, fontweight="bold",
                arrowprops=dict(arrowstyle="->", color=color),
            )

        # Volume bar
        ax2.bar(days, swipes, color="steelblue", alpha=0.7, label="Daily Swipes")
        ax2.set_ylabel("Swipes")
        ax2.set_xlabel("Day")
        ax2.legend(loc="upper left")

        plt.tight_layout()
        path = self.output_dir / filename
        fig.savefig(path, dpi=150, bbox_inches="tight")
        plt.close(fig)
        return str(path)

    # ------------------------------------------------------------------
    # Strategy comparison chart
    # ------------------------------------------------------------------

    def plot_strategy_comparison(
        self,
        strategy_results: dict[str, dict],
        title: str = "Strategy Comparison",
        filename: str = "strategy_comparison.png",
    ) -> str:
        """
        Compare multiple strategies side by side.

        Args:
            strategy_results: Dict from EloSimulator.compare_strategies()
            title: Chart title
            filename: Output filename

        Returns:
            Path to saved chart
        """
        fig, axes = plt.subplots(1, 2, figsize=(16, 7))

        names = list(strategy_results.keys())
        avgs = [r["avg_final_rating"] for r in strategy_results.values()]
        stds = [r["std_final_rating"] for r in strategy_results.values()]
        mins = [r["min_rating"] for r in strategy_results.values()]
        maxs = [r["max_rating"] for r in strategy_results.values()]

        # Bar chart with error bars
        colors = sns.color_palette("husl", len(names))
        bars = axes[0].bar(names, avgs, yerr=stds, color=colors, edgecolor="white",
                          capsize=5, linewidth=0.5)
        axes[0].set_ylabel("Average Final Rating")
        axes[0].set_title("Mean Rating (± Std Dev)")
        axes[0].axhline(y=1000, color="gray", linestyle="--", alpha=0.5, label="Baseline")
        axes[0].legend()

        for bar, val in zip(bars, avgs):
            axes[0].text(
                bar.get_x() + bar.get_width() / 2, val + 5,
                f"{val:.0f}", ha="center", fontsize=10, fontweight="bold",
            )

        # Range chart
        for i, (name, color) in enumerate(zip(names, colors)):
            axes[1].plot([i, i], [mins[i], maxs[i]], color=color, linewidth=3)
            axes[1].plot(i, avgs[i], "o", color=color, markersize=10, zorder=5)
            axes[1].plot(i, mins[i], "v", color=color, markersize=8)
            axes[1].plot(i, maxs[i], "^", color=color, markersize=8)

        axes[1].set_xticks(range(len(names)))
        axes[1].set_xticklabels(names)
        axes[1].set_ylabel("Rating Range")
        axes[1].set_title("Rating Distribution (Min / Avg / Max)")
        axes[1].axhline(y=1000, color="gray", linestyle="--", alpha=0.5)

        fig.suptitle(title, fontsize=16, fontweight="bold")
        plt.tight_layout()

        path = self.output_dir / filename
        fig.savefig(path, dpi=150, bbox_inches="tight")
        plt.close(fig)
        return str(path)

    # ------------------------------------------------------------------
    # Correlation heatmap
    # ------------------------------------------------------------------

    def plot_correlation_matrix(
        self,
        variables: dict[str, list[float]],
        title: str = "Variable Correlation Matrix",
        filename: str = "correlation_matrix.png",
    ) -> str:
        """
        Plot a correlation heatmap for all variable pairs.

        Args:
            variables: Dict of variable name -> values
            title: Chart title
            filename: Output filename

        Returns:
            Path to saved chart
        """
        names = list(variables.keys())
        n = len(names)
        corr_matrix = np.zeros((n, n))

        for i in range(n):
            for j in range(n):
                if i == j:
                    corr_matrix[i][j] = 1.0
                else:
                    a = np.array(variables[names[i]])
                    b = np.array(variables[names[j]])
                    min_len = min(len(a), len(b))
                    if min_len >= 5:
                        from scipy.stats import pearsonr
                        corr, _ = pearsonr(a[:min_len], b[:min_len])
                        corr_matrix[i][j] = corr
                    else:
                        corr_matrix[i][j] = 0.0

        fig, ax = plt.subplots(figsize=(max(10, n * 1.2), max(8, n * 1.0)))

        mask = np.triu(np.ones_like(corr_matrix, dtype=bool), k=1)
        sns.heatmap(
            corr_matrix, mask=mask, annot=True, fmt=".2f",
            xticklabels=names, yticklabels=names,
            cmap="RdBu_r", center=0, vmin=-1, vmax=1,
            square=True, ax=ax,
            cbar_kws={"label": "Pearson Correlation"},
        )

        ax.set_title(title, fontsize=14, fontweight="bold")
        plt.tight_layout()

        path = self.output_dir / filename
        fig.savefig(path, dpi=150, bbox_inches="tight")
        plt.close(fig)
        return str(path)

    # ------------------------------------------------------------------
    # Recommendation report
    # ------------------------------------------------------------------

    def plot_recommendation_impact(
        self,
        recommendations: list[dict],
        title: str = "Optimization Recommendations by Impact",
        filename: str = "recommendation_impact.png",
    ) -> str:
        """
        Visualize recommendations sorted by estimated impact.

        Args:
            recommendations: List of dicts with 'title', 'estimated_impact',
                           'priority', 'category'
            title: Chart title
            filename: Output filename

        Returns:
            Path to saved chart
        """
        if not recommendations:
            return ""

        recs = sorted(recommendations, key=lambda r: r["estimated_impact"])

        fig, ax = plt.subplots(figsize=(14, max(6, len(recs) * 0.5)))

        titles = [r["title"][:50] for r in recs]
        impacts = [r["estimated_impact"] for r in recs]
        priorities = [r.get("priority", "medium") for r in recs]

        priority_colors = {
            "critical": "#ff4444",
            "high": "#ff8800",
            "medium": "#ffcc00",
            "low": "#88cc44",
        }
        colors = [priority_colors.get(p, "#888888") for p in priorities]

        bars = ax.barh(titles, impacts, color=colors, edgecolor="white", linewidth=0.5)

        for bar, impact in zip(bars, impacts):
            ax.text(
                impact + 0.005, bar.get_y() + bar.get_height() / 2,
                f"{impact:.0%}", va="center", fontsize=9,
            )

        ax.set_xlim(0, max(impacts) * 1.2)
        ax.set_xlabel("Estimated Impact on Score")
        ax.set_title(title, fontsize=14, fontweight="bold")

        # Legend
        from matplotlib.patches import Patch
        legend_items = [
            Patch(facecolor=c, label=p.capitalize())
            for p, c in priority_colors.items()
        ]
        ax.legend(handles=legend_items, title="Priority", loc="lower right")

        plt.tight_layout()
        path = self.output_dir / filename
        fig.savefig(path, dpi=150, bbox_inches="tight")
        plt.close(fig)
        return str(path)

    # ------------------------------------------------------------------
    # Experiment results chart
    # ------------------------------------------------------------------

    def plot_experiment_results(
        self,
        control_data: list[float],
        treatment_data: list[float],
        control_label: str = "Control",
        treatment_label: str = "Treatment",
        metric_name: str = "Metric",
        p_value: Optional[float] = None,
        title: str = "Experiment Results",
        filename: str = "experiment_results.png",
    ) -> str:
        """
        Visualize A/B test results with distribution comparison.

        Returns:
            Path to saved chart
        """
        fig, axes = plt.subplots(1, 3, figsize=(18, 6))

        # Distribution comparison
        axes[0].hist(control_data, bins=20, alpha=0.6, label=control_label, color="steelblue")
        axes[0].hist(treatment_data, bins=20, alpha=0.6, label=treatment_label, color="coral")
        axes[0].axvline(np.mean(control_data), color="steelblue", linestyle="--", linewidth=2)
        axes[0].axvline(np.mean(treatment_data), color="coral", linestyle="--", linewidth=2)
        axes[0].set_xlabel(metric_name)
        axes[0].set_ylabel("Frequency")
        axes[0].set_title("Distribution Comparison")
        axes[0].legend()

        # Box plot
        axes[1].boxplot(
            [control_data, treatment_data],
            labels=[control_label, treatment_label],
            patch_artist=True,
            boxprops=[dict(facecolor="steelblue", alpha=0.6), dict(facecolor="coral", alpha=0.6)],
        )
        axes[1].set_ylabel(metric_name)
        axes[1].set_title("Distribution Summary")

        # Summary statistics
        summary_text = (
            f"--- {control_label} ---\n"
            f"Mean: {np.mean(control_data):.4f}\n"
            f"Std:  {np.std(control_data):.4f}\n"
            f"N:    {len(control_data)}\n\n"
            f"--- {treatment_label} ---\n"
            f"Mean: {np.mean(treatment_data):.4f}\n"
            f"Std:  {np.std(treatment_data):.4f}\n"
            f"N:    {len(treatment_data)}\n\n"
            f"--- Comparison ---\n"
            f"Diff: {np.mean(treatment_data) - np.mean(control_data):+.4f}\n"
        )
        if p_value is not None:
            sig = "Yes" if p_value < 0.05 else "No"
            summary_text += f"p-value: {p_value:.4f}\nSignificant: {sig}"

        axes[2].text(
            0.1, 0.5, summary_text,
            transform=axes[2].transAxes,
            fontsize=11, fontfamily="monospace",
            verticalalignment="center",
            bbox=dict(boxstyle="round", facecolor="wheat", alpha=0.5),
        )
        axes[2].axis("off")
        axes[2].set_title("Statistical Summary")

        fig.suptitle(title, fontsize=16, fontweight="bold")
        plt.tight_layout()

        path = self.output_dir / filename
        fig.savefig(path, dpi=150, bbox_inches="tight")
        plt.close(fig)
        return str(path)

    # ------------------------------------------------------------------
    # Marketplace analysis chart
    # ------------------------------------------------------------------

    def plot_marketplace_analysis(
        self,
        analysis: dict,
        title: str = "Marketplace Analysis",
        filename: str = "marketplace_analysis.png",
    ) -> str:
        """
        Visualize marketplace conditions and opportunities.

        Args:
            analysis: Dict with difficulty, timing, competition data
            title: Chart title
            filename: Output filename

        Returns:
            Path to saved chart
        """
        fig = plt.figure(figsize=(16, 10))
        gs = gridspec.GridSpec(2, 2, figure=fig)

        # Difficulty gauge
        ax1 = fig.add_subplot(gs[0, 0])
        difficulty = analysis.get("difficulty_score", 0.5)
        categories = ["Easy", "Moderate", "Competitive", "Very Hard"]
        values = [0.25, 0.50, 0.75, 1.0]
        colors_d = ["#44bb44", "#ffcc00", "#ff8800", "#ff4444"]
        ax1.barh(categories, values, color=colors_d, alpha=0.3, edgecolor="white")
        ax1.axvline(difficulty, color="black", linewidth=3, label=f"Current: {difficulty:.2f}")
        ax1.set_xlim(0, 1)
        ax1.set_title("Marketplace Difficulty")
        ax1.legend()

        # Timing score
        ax2 = fig.add_subplot(gs[0, 1])
        timing = analysis.get("timing_score", 0.5)
        theta = np.linspace(0, 2 * np.pi, 24, endpoint=False)
        peak_pattern = [0.3, 0.2, 0.2, 0.1, 0.1, 0.2, 0.3, 0.4, 0.5,
                       0.5, 0.5, 0.5, 0.6, 0.6, 0.6, 0.6, 0.7, 0.8,
                       0.9, 1.0, 1.0, 0.9, 0.7, 0.5]
        ax2.bar(range(24), peak_pattern, color="steelblue", alpha=0.6)
        current_hour = analysis.get("local_hour", 20)
        ax2.bar(current_hour, peak_pattern[current_hour], color="red", alpha=0.8, label=f"Now ({current_hour}:00)")
        ax2.set_xlabel("Hour of Day")
        ax2.set_ylabel("Activity Level")
        ax2.set_title(f"Daily Activity Pattern (Timing Score: {timing:.2f})")
        ax2.legend()

        # Seasonal multipliers
        ax3 = fig.add_subplot(gs[1, 0])
        from config.defaults import SEASONAL_MULTIPLIERS
        months = list(SEASONAL_MULTIPLIERS.keys())
        multipliers = list(SEASONAL_MULTIPLIERS.values())
        month_colors = ["coral" if m >= 1.15 else "steelblue" if m >= 1.0 else "gray" for m in multipliers]
        ax3.bar(range(12), multipliers, color=month_colors, edgecolor="white")
        ax3.set_xticks(range(12))
        ax3.set_xticklabels([m[:3].capitalize() for m in months], rotation=45)
        ax3.axhline(y=1.0, color="gray", linestyle="--", alpha=0.5)
        ax3.set_ylabel("Engagement Multiplier")
        ax3.set_title("Seasonal Engagement Patterns")

        # Competition index
        ax4 = fig.add_subplot(gs[1, 1])
        competition = analysis.get("competition_index", 0.5)
        age_brackets = ["18-24", "25-34", "35-44", "45+"]
        comp_values = [0.5, 0.8, 0.6, 0.4]
        ax4.bar(age_brackets, comp_values, color="lightcoral", alpha=0.6, edgecolor="white")
        current_bracket = analysis.get("age_bracket", "25-34")
        idx = age_brackets.index(current_bracket) if current_bracket in age_brackets else 1
        ax4.bar(age_brackets[idx], comp_values[idx], color="red", alpha=0.8,
               label=f"Your bracket ({current_bracket})")
        ax4.set_ylabel("Competition Index")
        ax4.set_title(f"Age Bracket Competition (Index: {competition:.2f})")
        ax4.legend()

        fig.suptitle(title, fontsize=16, fontweight="bold")
        plt.tight_layout()

        path = self.output_dir / filename
        fig.savefig(path, dpi=150, bbox_inches="tight")
        plt.close(fig)
        return str(path)
