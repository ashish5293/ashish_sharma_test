"""
Utility functions and helpers.

Provides common operations used across the research framework.
"""

from __future__ import annotations

import json
from datetime import datetime
from pathlib import Path
from typing import Any

import yaml


def load_yaml_config(path: str) -> dict:
    """Load a YAML configuration file."""
    with open(path, "r") as f:
        return yaml.safe_load(f)


def save_json(data: Any, path: str, indent: int = 2) -> None:
    """Save data to a JSON file."""
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    with open(p, "w") as f:
        json.dump(data, f, indent=indent, default=str)


def load_json(path: str) -> Any:
    """Load data from a JSON file."""
    with open(path, "r") as f:
        return json.load(f)


def format_score(score: float) -> str:
    """Format a 0-1 score as a percentage string."""
    return f"{score:.1%}"


def format_tier(tier: str) -> str:
    """Format a tier name for display."""
    tier_display = {
        "tier_1_low": "Tier 1 - Low",
        "tier_2_below_avg": "Tier 2 - Below Average",
        "tier_3_average": "Tier 3 - Average",
        "tier_4_above_avg": "Tier 4 - Above Average",
        "tier_5_high": "Tier 5 - High",
        "tier_6_top": "Tier 6 - Top",
    }
    return tier_display.get(tier, tier)


def format_report_header(title: str, width: int = 70) -> str:
    """Create a formatted section header."""
    return f"\n{'=' * width}\n{title.center(width)}\n{'=' * width}\n"


def format_recommendation_table(recommendations: list) -> str:
    """Format recommendations as a text table."""
    lines = []
    for i, rec in enumerate(recommendations, 1):
        priority_symbols = {
            "critical": "[!!!]",
            "high": "[!! ]",
            "medium": "[!  ]",
            "low": "[   ]",
        }
        symbol = priority_symbols.get(
            rec.priority.value if hasattr(rec.priority, "value") else rec.priority,
            "[   ]"
        )
        impact_str = format_score(rec.estimated_impact)
        lines.append(
            f"  {i:2d}. {symbol} {rec.title}\n"
            f"      Impact: {impact_str} | Effort: {rec.effort_level} | Category: "
            f"{rec.category.value if hasattr(rec.category, 'value') else rec.category}\n"
            f"      {rec.description}\n"
        )
    return "\n".join(lines)


def timestamp_str() -> str:
    """Get current timestamp as a formatted string."""
    return datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")


def clamp(value: float, low: float = 0.0, high: float = 1.0) -> float:
    """Clamp a value between low and high bounds."""
    return max(low, min(high, value))
