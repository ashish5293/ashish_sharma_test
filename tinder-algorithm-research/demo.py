"""
Demo script showcasing the full research framework capabilities.

Creates sample data, runs analyses, and generates reports to
demonstrate all framework features.
"""

from __future__ import annotations

import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from datetime import datetime, timedelta

from rich.console import Console
from rich.panel import Panel
from rich.table import Table

console = Console()


# ======================================================================
# Demo data creators
# ======================================================================

def create_demo_profile(profile_id: str = "demo_male_28"):
    """Create a representative demo profile for analysis."""
    from models.profile import (
        ProfileData,
        DemographicAttributes,
        PhotoAttributes,
        PhotoData,
        BioAttributes,
        LifestyleAttributes,
        EducationLevel,
        ProfessionCategory,
        VerificationStatus,
        PhotoCategory,
        PhotoQuality,
        FacialExpression,
        BioTone,
        SentimentScore,
    )

    demographics = DemographicAttributes(
        age=28,
        height_cm=180,
        height_disclosed=True,
        education_level=EducationLevel.BACHELORS,
        profession_category=ProfessionCategory.TECH,
        job_title="Software Engineer",
        company="Tech Company",
        school="State University",
        living_in="New York",
        verification_status=VerificationStatus.VERIFIED,
        linked_instagram=True,
        linked_spotify=True,
        instagram_follower_count=850,
        lifestyle_tags=["hiking", "photography", "cooking", "travel"],
        relationship_intent="long_term",
    )

    photos = PhotoAttributes(
        photos=[
            PhotoData(
                position=1,
                category=PhotoCategory.SOLO_PORTRAIT,
                quality=PhotoQuality.HIGH,
                facial_expression=FacialExpression.SMILING,
                has_clear_face=True,
                is_solo=True,
                lighting_score=0.85,
                composition_score=0.80,
            ),
            PhotoData(
                position=2,
                category=PhotoCategory.ACTIVITY_OUTDOOR,
                quality=PhotoQuality.HIGH,
                facial_expression=FacialExpression.CANDID,
                has_clear_face=True,
                is_solo=True,
                lighting_score=0.75,
                composition_score=0.70,
            ),
            PhotoData(
                position=3,
                category=PhotoCategory.TRAVEL,
                quality=PhotoQuality.MEDIUM,
                has_clear_face=True,
                is_solo=True,
                lighting_score=0.70,
                composition_score=0.65,
            ),
            PhotoData(
                position=4,
                category=PhotoCategory.GROUP_SOCIAL,
                quality=PhotoQuality.MEDIUM,
                has_clear_face=True,
                is_solo=False,
                lighting_score=0.60,
                composition_score=0.55,
            ),
            PhotoData(
                position=5,
                category=PhotoCategory.CASUAL,
                quality=PhotoQuality.HIGH,
                facial_expression=FacialExpression.LAUGHING,
                has_clear_face=True,
                is_solo=True,
                lighting_score=0.80,
                composition_score=0.75,
            ),
        ],
        total_count=5,
        solo_ratio=0.80,
        activity_diversity_score=0.65,
        avg_quality_score=0.72,
        avg_lighting_score=0.74,
        has_clear_face_first=True,
        outfit_variety_score=0.60,
        environment_variety_score=0.70,
        refresh_frequency_days=45,
    )

    bio = BioAttributes(
        bio_text="Software engineer who'd rather be on a mountain. I cook a mean risotto and can debate the best coffee shops in NYC for hours. Looking for someone to explore hidden gems with. Tell me your most underrated travel destination.",
        bio_length=220,
        word_count=38,
        has_bio=True,
        readability_score=0.80,
        tone=BioTone.WITTY,
        sentiment=SentimentScore.POSITIVE,
        humor_score=0.55,
        originality_score=0.65,
        has_conversation_hooks=True,
        conversation_hook_count=2,
        contains_spam_patterns=False,
        contains_social_handles=False,
        emoji_count=0,
        keyword_tags=["engineer", "hiking", "cooking", "travel", "coffee"],
    )

    lifestyle = LifestyleAttributes(
        interests=["hiking", "photography", "cooking", "travel", "coffee", "music", "reading"],
        anthem_song="Mr. Brightside - The Killers",
        top_spotify_artists=["The Killers", "Arctic Monkeys", "Tame Impala"],
        workout="Active",
        dietary="Omnivore",
    )

    return ProfileData(
        profile_id=profile_id,
        demographics=demographics,
        photos=photos,
        bio=bio,
        lifestyle=lifestyle,
    )


def create_demo_behaviors():
    """Create demo behavioral data."""
    from models.behavior import (
        SwipeBehavior,
        AppUsageBehavior,
        MessagingBehavior,
        ProfileEditBehavior,
        TrustSignals,
    )

    now = datetime.utcnow()
    week_ago = now - timedelta(days=7)

    swipe = SwipeBehavior(
        window_start=week_ago,
        window_end=now,
        total_swipes=280,
        right_swipes=98,
        left_swipes=180,
        super_likes=2,
        right_swipe_ratio=0.35,
        selectiveness_score=0.65,
        avg_time_per_swipe_seconds=2.8,
        median_time_per_swipe_seconds=2.5,
        time_variance=1.2,
        selectivity_trend=0.02,
        match_rate_from_right_swipes=0.08,
    )

    usage = AppUsageBehavior(
        window_start=week_ago,
        window_end=now,
        total_sessions=21,
        avg_sessions_per_day=3.0,
        avg_session_duration_minutes=12.0,
        total_active_minutes=252.0,
        peak_usage_time="evening",
        evening_session_ratio=0.65,
        late_night_session_ratio=0.10,
        daily_activity_streak=7,
        activity_consistency_score=0.75,
        longest_inactivity_gap_hours=18.0,
        binge_session_count=1,
        days_since_last_activity=0.5,
        is_returning_from_inactivity=False,
    )

    messaging = MessagingBehavior(
        window_start=week_ago,
        window_end=now,
        total_messages_sent=24,
        total_messages_received=18,
        total_first_messages=8,
        first_message_count=8,
        avg_message_length=42.0,
        avg_word_count=8.5,
        message_originality_score=0.60,
        avg_first_message_delay_minutes=120.0,
        avg_response_latency_minutes=45.0,
        median_response_latency_minutes=30.0,
        avg_conversation_depth=6.0,
        conversations_with_reply=5,
        reply_rate=0.625,
        conversation_retention_rate=0.70,
        unmatch_rate=0.10,
        reported_count=0,
        ghosted_count=2,
    )

    editing = ProfileEditBehavior(
        window_start=now - timedelta(days=30),
        window_end=now,
        total_edits=3,
        photo_replacements=2,
        bio_updates=1,
        demographic_edits=0,
        reorder_events=0,
        major_edit_count=1,
        minor_edit_count=2,
        avg_days_between_edits=10.0,
        last_edit_date=now - timedelta(days=5),
        days_since_last_edit=5.0,
    )

    trust = TrustSignals(
        account_age_days=45,
        is_verified=True,
        device_consistency=True,
        same_device_days=45,
        location_stability_score=0.85,
        uses_vpn=False,
        recent_travel_events=0,
        account_reset_count=0,
        phone_number_verified=True,
        email_verified=True,
        linked_social_count=2,
        has_active_subscription=False,
        subscription_tier=None,
    )

    return {
        "swipe": swipe,
        "usage": usage,
        "messaging": messaging,
        "editing": editing,
        "trust": trust,
    }


def create_demo_metrics():
    """Create demo performance metrics."""
    from models.metrics import (
        ExposureMetrics,
        MatchingMetrics,
        EngagementMetrics,
        TrendDirection,
    )

    now = datetime.utcnow()
    week_ago = now - timedelta(days=7)

    exposure = ExposureMetrics(
        window_start=week_ago,
        window_end=now,
        estimated_impressions=350,
        estimated_stack_position=35.0,
        high_tier_exposure_ratio=0.25,
        geographic_reach_km=25.0,
        incoming_likes=22,
        incoming_super_likes=1,
        profile_views_estimate=200,
    )

    matching = MatchingMetrics(
        window_start=week_ago,
        window_end=now,
        total_matches=12,
        new_matches=8,
        matches_from_right_swipes=6,
        matches_from_incoming_likes=6,
        match_rate=0.061,
        incoming_like_rate=0.063,
        avg_match_tier_estimate=5.5,
        high_tier_match_ratio=0.30,
        match_rate_7d_avg=0.061,
        match_rate_30d_avg=0.055,
        match_rate_trend=TrendDirection.RISING,
    )

    engagement = EngagementMetrics(
        window_start=week_ago,
        window_end=now,
        message_reply_rate=0.625,
        avg_conversation_length=6.0,
        conversations_started=8,
        conversations_with_exchange=5,
        match_retention_rate=0.75,
        avg_match_lifespan_days=12.0,
        unmatch_count=2,
        unmatched_by_other_count=1,
        conversation_to_date_estimate=0.15,
    )

    return {
        "exposure": exposure,
        "matching": matching,
        "engagement": engagement,
    }


# ======================================================================
# Full demo
# ======================================================================

def run_full_demo():
    """Run the complete demonstration pipeline."""

    console.print(Panel.fit(
        "[bold magenta]Tinder Algorithm Optimization Research Framework[/bold magenta]\n"
        "[dim]Complete Analysis Pipeline Demo[/dim]",
        border_style="magenta",
    ))

    # 1. Create profile and compute score
    console.print("\n[bold cyan]Phase 1: Desirability Score Analysis[/bold cyan]")
    console.print("-" * 50)

    profile = create_demo_profile()
    behaviors = create_demo_behaviors()
    metrics = create_demo_metrics()

    from engine.scoring import DesirabilityScorer
    scorer = DesirabilityScorer()
    score = scorer.compute_score(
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

    console.print(f"  Profile Completeness: {profile.profile_completeness_score:.1%}")
    console.print(f"  Trust Score:          {profile.trust_score:.1%}")
    console.print(f"  Composite Score:      [bold]{score.composite_score:.4f}[/bold]")
    console.print(f"  Estimated Tier:       [yellow]{score.estimated_tier.value}[/yellow]")
    console.print(f"  Estimated ELO:        {score.estimated_elo:.0f}")
    console.print(f"  Effective Score:      {score.effective_score():.4f}")

    # 2. ELO Simulation
    console.print("\n[bold cyan]Phase 2: ELO Rating Simulation[/bold cyan]")
    console.print("-" * 50)

    from engine.elo_simulator import EloSimulator, EloProfile
    simulator = EloSimulator()

    strategies = {
        "Mass Swiper": {"selectiveness": 0.80, "avg_swipes_per_day": 100, "base_match_rate": 0.03},
        "Moderate": {"selectiveness": 0.40, "avg_swipes_per_day": 50, "base_match_rate": 0.05},
        "Selective": {"selectiveness": 0.25, "avg_swipes_per_day": 40, "base_match_rate": 0.07},
    }

    comparison = simulator.compare_strategies(strategies, days=30, n_simulations=15)

    table = Table(title="30-Day Strategy Comparison", show_header=True, header_style="bold magenta")
    table.add_column("Strategy")
    table.add_column("Avg Rating", justify="right")
    table.add_column("Std Dev", justify="right")
    table.add_column("vs Baseline", justify="right")

    for name, r in comparison.items():
        diff = r["avg_final_rating"] - 1000
        color = "green" if diff > 0 else "red"
        table.add_row(
            name,
            f"{r['avg_final_rating']:.0f}",
            f"{r['std_final_rating']:.0f}",
            f"[{color}]{diff:+.0f}[/{color}]",
        )
    console.print(table)

    # 3. Optimization recommendations
    console.print("\n[bold cyan]Phase 3: Optimization Recommendations[/bold cyan]")
    console.print("-" * 50)

    from strategies.optimizer import StrategyOptimizer
    optimizer = StrategyOptimizer()
    report = optimizer.generate_report(
        profile=profile,
        score=score,
        swipe=behaviors["swipe"],
        usage=behaviors["usage"],
        messaging=behaviors["messaging"],
        editing=behaviors["editing"],
        trust=behaviors["trust"],
        matching=metrics["matching"],
        engagement=metrics["engagement"],
    )

    console.print(f"  Total Recommendations: {report.total_recommendations}")
    console.print(f"  Estimated Improvement: +{report.estimated_score_improvement:.1%}")
    console.print()

    for i, rec in enumerate(report.recommendations[:5], 1):
        priority_colors = {"critical": "red", "high": "yellow", "medium": "cyan", "low": "green"}
        color = priority_colors.get(rec.priority.value, "white")
        console.print(f"  [{color}]{i}. [{rec.priority.value.upper()}] {rec.title}[/{color}]")
        console.print(f"     Impact: {rec.estimated_impact:.0%} | {rec.description}")

    if report.total_recommendations > 5:
        console.print(f"\n  [dim]... and {report.total_recommendations - 5} more recommendations[/dim]")

    # 4. Marketplace analysis
    console.print("\n[bold cyan]Phase 4: Marketplace Analysis[/bold cyan]")
    console.print("-" * 50)

    from analysis.marketplace import MarketplaceAnalyzer, MarketplaceContext
    mkt = MarketplaceAnalyzer()
    ctx = MarketplaceContext(
        city="New York",
        population_density="high",
        gender_ratio=2.5,
        age_bracket="25-34",
        season="february",
        day_of_week="friday",
        local_hour=21,
        competition_level="high",
    )
    mkt_result = mkt.analyse(ctx)

    console.print(f"  Difficulty:   {mkt_result.difficulty_score:.2f}")
    console.print(f"  Timing:       {mkt_result.timing_score:.2f}")
    console.print(f"  Seasonal:     {mkt_result.seasonal_multiplier:.2f}x")
    console.print(f"  Competition:  {mkt_result.competition_index:.2f}")

    # 5. Pattern detection demo
    console.print("\n[bold cyan]Phase 5: Pattern Detection[/bold cyan]")
    console.print("-" * 50)

    from analysis.pattern_detector import PatternDetector
    import numpy as np
    detector = PatternDetector()

    # Generate sample data with a boost event
    rng = np.random.default_rng(42)
    match_rates = list(rng.normal(0.06, 0.01, 30))
    match_rates[15] = 0.12  # Inject a boost
    match_rates[22] = 0.02  # Inject a penalty
    timestamps = [datetime.utcnow() - timedelta(days=30 - i) for i in range(30)]

    boosts = detector.detect_boost_events(match_rates, timestamps)
    penalties = detector.detect_penalty_events(match_rates, timestamps)

    console.print(f"  Boost events detected:   {len(boosts)}")
    for b in boosts:
        console.print(f"    [green]- {b.description[:80]}[/green]")
    console.print(f"  Penalty events detected: {len(penalties)}")
    for p in penalties:
        console.print(f"    [red]- {p.description[:80]}[/red]")

    # Trend analysis
    trend = detector.analyse_trend("match_rate", match_rates, period_days=30)
    console.print(f"  Match rate trend:        {trend.trend_direction} (slope: {trend.slope:.4f})")

    # Summary
    console.print(Panel.fit(
        f"[bold green]Analysis Complete[/bold green]\n\n"
        f"Score: {score.composite_score:.4f} | Tier: {score.estimated_tier.value} | "
        f"ELO: {score.estimated_elo:.0f}\n"
        f"Recommendations: {report.total_recommendations} | "
        f"Est. Improvement: +{report.estimated_score_improvement:.1%}\n"
        f"Marketplace Difficulty: {mkt_result.difficulty_score:.2f} | "
        f"Competition: {mkt_result.competition_index:.2f}",
        border_style="green",
    ))


if __name__ == "__main__":
    run_full_demo()
