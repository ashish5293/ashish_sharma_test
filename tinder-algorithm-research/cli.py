"""
Command-line interface for the Tinder Algorithm Research Framework.

Provides commands for running analyses, simulations, experiments,
and generating reports.
"""

from __future__ import annotations

import sys
import os

# Ensure project root is on the path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import click
from rich.console import Console
from rich.table import Table
from rich.panel import Panel
from rich.text import Text

console = Console()


@click.group()
@click.version_option(version="1.0.0")
def main():
    """Tinder Algorithm Optimization Research Framework (Male Profiles)"""
    pass


# ======================================================================
# Score command
# ======================================================================

@main.command()
@click.option("--profile-id", default="demo_profile", help="Profile identifier")
def score(profile_id: str):
    """Compute desirability score for a demo profile."""
    from demo import create_demo_profile, create_demo_behaviors, create_demo_metrics
    from engine.scoring import DesirabilityScorer

    console.print(Panel.fit(
        "[bold cyan]Desirability Score Analysis[/bold cyan]",
        border_style="cyan",
    ))

    profile = create_demo_profile(profile_id)
    behaviors = create_demo_behaviors()
    metrics = create_demo_metrics()

    scorer = DesirabilityScorer()
    result = scorer.compute_score(
        profile=profile,
        swipe=behaviors["swipe"],
        usage=behaviors["usage"],
        messaging=behaviors["messaging"],
        editing=behaviors["editing"],
        trust=behaviors["trust"],
        matching=metrics["matching"],
        engagement=metrics["engagement"],
        exposure=metrics["exposure"],
    )

    # Component scores table
    table = Table(title="Component Scores", show_header=True, header_style="bold magenta")
    table.add_column("Component", style="cyan")
    table.add_column("Score", justify="right")
    table.add_column("Bar", justify="left")

    components = {
        "Profile Quality": result.profile_quality_score,
        "Photo Quality": result.photo_quality_score,
        "Bio Quality": result.bio_quality_score,
        "Behavioral": result.behavioral_score,
        "Interaction Success": result.interaction_success_score,
        "Trust/Credibility": result.trust_credibility_score,
        "Activity Consistency": result.activity_consistency_score,
        "Popularity Momentum": result.popularity_momentum_score,
    }

    for name, val in components.items():
        bar_len = int(val * 30)
        bar = "[green]" + "█" * bar_len + "[/green]" + "░" * (30 - bar_len)
        table.add_row(name, f"{val:.3f}", bar)

    console.print(table)

    # Summary
    console.print()
    console.print(f"  [bold]Composite Score:[/bold] [cyan]{result.composite_score:.4f}[/cyan]")
    console.print(f"  [bold]Estimated Tier:[/bold]  [yellow]{result.estimated_tier.value}[/yellow]")
    console.print(f"  [bold]Estimated ELO:[/bold]   [cyan]{result.estimated_elo:.0f}[/cyan]")
    console.print(f"  [bold]Boost Multiplier:[/bold] {result.active_boost_multiplier:.2f}x")
    console.print(f"  [bold]Penalty Multiplier:[/bold] {result.active_penalty_multiplier:.2f}x")
    console.print(f"  [bold]Effective Score:[/bold] [green]{result.effective_score():.4f}[/green]")
    console.print(f"  [bold]7-day Trend:[/bold]     {result.score_7d_trend.value}")


# ======================================================================
# Simulate command
# ======================================================================

@main.command()
@click.option("--days", default=30, help="Number of days to simulate")
@click.option("--strategies", is_flag=True, help="Compare multiple strategies")
def simulate(days: int, strategies: bool):
    """Run ELO rating simulation."""
    from engine.elo_simulator import EloSimulator, EloProfile

    console.print(Panel.fit(
        "[bold cyan]ELO Rating Simulation[/bold cyan]",
        border_style="cyan",
    ))

    simulator = EloSimulator()

    if strategies:
        strategy_configs = {
            "Mass Swiper (80%)": {
                "selectiveness": 0.80,
                "avg_swipes_per_day": 100,
                "base_match_rate": 0.03,
            },
            "Moderate (40%)": {
                "selectiveness": 0.40,
                "avg_swipes_per_day": 50,
                "base_match_rate": 0.05,
            },
            "Selective (25%)": {
                "selectiveness": 0.25,
                "avg_swipes_per_day": 40,
                "base_match_rate": 0.07,
            },
            "Very Selective (15%)": {
                "selectiveness": 0.15,
                "avg_swipes_per_day": 30,
                "base_match_rate": 0.09,
            },
        }

        console.print(f"Comparing {len(strategy_configs)} strategies over {days} days...\n")
        results = simulator.compare_strategies(strategy_configs, days=days, n_simulations=20)

        table = Table(title=f"Strategy Comparison ({days} days)", show_header=True, header_style="bold magenta")
        table.add_column("Strategy", style="cyan")
        table.add_column("Avg Rating", justify="right")
        table.add_column("Std Dev", justify="right")
        table.add_column("Min", justify="right")
        table.add_column("Max", justify="right")
        table.add_column("vs Baseline", justify="right")

        for name, r in results.items():
            diff = r["avg_final_rating"] - 1000
            diff_color = "green" if diff > 0 else "red"
            table.add_row(
                name,
                f"{r['avg_final_rating']:.0f}",
                f"{r['std_final_rating']:.0f}",
                f"{r['min_rating']:.0f}",
                f"{r['max_rating']:.0f}",
                f"[{diff_color}]{diff:+.0f}[/{diff_color}]",
            )

        console.print(table)

    else:
        profile = EloProfile(profile_id="sim_profile")
        console.print(f"Simulating {days} days of activity...\n")
        result = simulator.simulate_days(profile, days=days)

        console.print(f"  [bold]Final Rating:[/bold] [cyan]{result['final_rating']:.0f}[/cyan]")
        console.print(f"  [bold]Peak Rating:[/bold]  {result['peak_rating']:.0f}")
        console.print(f"  [bold]Lowest Rating:[/bold] {result['lowest_rating']:.0f}")
        console.print(f"  [bold]Win Rate:[/bold]      {result['win_rate']:.1%}")
        console.print(f"  [bold]Trend:[/bold]         {result['trend']}")
        console.print(f"  [bold]Interactions:[/bold]  {result['total_interactions']}")


# ======================================================================
# Optimize command
# ======================================================================

@main.command()
@click.option("--profile-id", default="demo_profile", help="Profile identifier")
def optimize(profile_id: str):
    """Generate optimization recommendations."""
    from demo import create_demo_profile, create_demo_behaviors, create_demo_metrics
    from engine.scoring import DesirabilityScorer
    from strategies.optimizer import StrategyOptimizer

    console.print(Panel.fit(
        "[bold cyan]Profile Optimization Report[/bold cyan]",
        border_style="cyan",
    ))

    profile = create_demo_profile(profile_id)
    behaviors = create_demo_behaviors()
    metrics = create_demo_metrics()

    scorer = DesirabilityScorer()
    score_result = scorer.compute_score(
        profile=profile,
        swipe=behaviors["swipe"],
        usage=behaviors["usage"],
        messaging=behaviors["messaging"],
        editing=behaviors["editing"],
        trust=behaviors["trust"],
        matching=metrics["matching"],
        engagement=metrics["engagement"],
        exposure=metrics["exposure"],
    )

    optimizer = StrategyOptimizer()
    report = optimizer.generate_report(
        profile=profile,
        score=score_result,
        swipe=behaviors["swipe"],
        usage=behaviors["usage"],
        messaging=behaviors["messaging"],
        editing=behaviors["editing"],
        trust=behaviors["trust"],
        matching=metrics["matching"],
        engagement=metrics["engagement"],
    )

    console.print(f"\n  [bold]Current Score:[/bold] {report.current_score:.4f}")
    console.print(f"  [bold]Current Tier:[/bold]  {report.current_tier}")
    console.print(f"  [bold]Potential Improvement:[/bold] +{report.estimated_score_improvement:.1%}")
    console.print(f"  [bold]Total Recommendations:[/bold] {report.total_recommendations}")
    console.print(f"    Critical: {report.critical_count} | High: {report.high_count} | "
                  f"Medium: {report.medium_count} | Low: {report.low_count}\n")

    for i, rec in enumerate(report.recommendations, 1):
        priority_colors = {
            "critical": "red",
            "high": "yellow",
            "medium": "cyan",
            "low": "green",
        }
        color = priority_colors.get(rec.priority.value, "white")
        console.print(f"  [{color}]{i:2d}. [{rec.priority.value.upper()}] {rec.title}[/{color}]")
        console.print(f"      Impact: {rec.estimated_impact:.0%} | Effort: {rec.effort_level}")
        console.print(f"      {rec.description}")
        if rec.current_value:
            console.print(f"      Current: {rec.current_value} -> Target: {rec.target_value}")
        console.print()


# ======================================================================
# Experiment command
# ======================================================================

@main.command()
@click.option("--template", type=click.Choice([
    "photo_order", "bio_style", "swipe_selectiveness",
    "activity_frequency", "messaging_style", "profile_refresh",
]), default="swipe_selectiveness", help="Experiment template to use")
def experiment(template: str):
    """Create and view experiment templates."""
    from experiments.tracker import ExperimentTracker

    console.print(Panel.fit(
        "[bold cyan]Experiment Framework[/bold cyan]",
        border_style="cyan",
    ))

    tracker = ExperimentTracker()

    template_map = {
        "photo_order": tracker.create_photo_order_experiment,
        "bio_style": tracker.create_bio_style_experiment,
        "swipe_selectiveness": tracker.create_swipe_selectiveness_experiment,
        "activity_frequency": tracker.create_activity_frequency_experiment,
        "messaging_style": tracker.create_messaging_style_experiment,
        "profile_refresh": tracker.create_profile_refresh_experiment,
    }

    exp = template_map[template]()

    console.print(f"\n  [bold]Experiment:[/bold] {exp.name}")
    console.print(f"  [bold]Category:[/bold]   {exp.category.value}")
    console.print(f"  [bold]Hypothesis:[/bold] {exp.hypothesis}")
    console.print(f"  [bold]Duration:[/bold]   {exp.planned_duration_days} days")
    console.print(f"  [bold]Primary Metric:[/bold] {exp.primary_success_metric}")
    console.print(f"  [bold]Min Sample Size:[/bold] {exp.min_sample_size}")
    console.print()

    table = Table(title="Experiment Variants", show_header=True, header_style="bold magenta")
    table.add_column("Variant", style="cyan")
    table.add_column("Control", justify="center")
    table.add_column("Changes", style="dim")

    for v in exp.variants:
        table.add_row(
            v.variant_name,
            "Yes" if v.is_control else "No",
            str(v.variable_changes),
        )

    console.print(table)

    # Power analysis
    from experiments.tracker import ExperimentTracker
    n = tracker.power_analysis(effect_size=0.3)
    console.print(f"\n  [dim]Required sample size per group (d=0.3, alpha=0.05, power=0.80): {n}[/dim]")


# ======================================================================
# Marketplace command
# ======================================================================

@main.command()
@click.option("--city", default="New York", help="City for analysis")
@click.option("--age-bracket", default="25-34", help="Age bracket")
def marketplace(city: str, age_bracket: str):
    """Analyse marketplace dynamics."""
    from analysis.marketplace import MarketplaceAnalyzer, MarketplaceContext

    console.print(Panel.fit(
        "[bold cyan]Marketplace Analysis[/bold cyan]",
        border_style="cyan",
    ))

    ctx = MarketplaceContext(
        city=city,
        population_density="high",
        gender_ratio=2.5,
        age_bracket=age_bracket,
        season="february",
        day_of_week="friday",
        local_hour=21,
        competition_level="high",
    )

    analyzer = MarketplaceAnalyzer()
    result = analyzer.analyse(ctx)

    console.print(f"\n  [bold]City:[/bold] {city}")
    console.print(f"  [bold]Age Bracket:[/bold] {age_bracket}")
    console.print(f"  [bold]Difficulty Score:[/bold] {result.difficulty_score:.2f}")
    console.print(f"  [bold]Timing Score:[/bold] {result.timing_score:.2f}")
    console.print(f"  [bold]Seasonal Multiplier:[/bold] {result.seasonal_multiplier:.2f}x")
    console.print(f"  [bold]Competition Index:[/bold] {result.competition_index:.2f}")

    console.print("\n  [bold yellow]Opportunity Windows:[/bold yellow]")
    for window in result.opportunity_windows:
        console.print(f"    - {window}")

    console.print("\n  [bold yellow]Strategic Insights:[/bold yellow]")
    for insight in result.strategic_insights:
        console.print(f"    - {insight}")


# ======================================================================
# Full analysis command
# ======================================================================

@main.command()
def full_analysis():
    """Run complete analysis pipeline with demo data."""
    console.print(Panel.fit(
        "[bold cyan]Full Research Analysis Pipeline[/bold cyan]",
        border_style="cyan",
    ))

    console.print("\n[bold]Running all analysis modules...[/bold]\n")

    # Score
    console.print("[cyan]1/5[/cyan] Computing desirability score...")
    from demo import run_full_demo
    run_full_demo()

    console.print("\n[bold green]Analysis complete![/bold green]")


if __name__ == "__main__":
    main()
