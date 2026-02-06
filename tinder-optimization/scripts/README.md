# Tinder Optimization Scripts

## Overview

This directory contains Python scripts for data collection, analysis, and visualization of Tinder metrics.

---

## Directory Structure

```
scripts/
├── data-collection/       # Scripts for collecting metrics
│   └── daily_tracker.py  # Interactive daily metrics logger
├── analysis/             # Analysis and reporting scripts
│   └── weekly_analyzer.py # Weekly summary generator
└── visualization/        # Data visualization scripts
    └── (coming soon)
```

---

## Prerequisites

**Python 3.7+** required

No external dependencies needed - uses only Python standard library:
- `csv` - CSV file handling
- `datetime` - Date/time operations
- `pathlib` - File system paths
- `collections` - Data structures

---

## Scripts

### 1. Daily Tracker (`data-collection/daily_tracker.py`)

**Purpose:** Interactive command-line tool for logging daily Tinder metrics.

**Usage:**

```bash
python3 scripts/data-collection/daily_tracker.py
```

**Features:**
- Interactive prompts for all daily metrics
- Automatic percentage calculations
- CSV file creation and appending
- Data validation
- Summary display

**Workflow:**
1. Run script at end of each day
2. Answer prompts about swipes, matches, messages
3. Review summary
4. Confirm to save

**Output:**
- Saves to: `data/metrics/YYYY/daily-tracking-YYYY-MM.csv`
- Creates monthly files automatically
- Appends to existing files

**Example session:**

```
📊 TINDER DAILY METRICS - 2026-02-06 (Thursday)
============================================================

1️⃣ SWIPING ACTIVITY
   Swipes LEFT (pass) [0]: 70
   Swipes RIGHT (like) [0]: 30
   → Total swipes: 100
   → Right swipe %: 30.0%

2️⃣ MATCHING
   New MATCHES today [0]: 4
   → Match rate: 13.33%
   Incoming LIKES (Gold only, -1 if N/A) [-1]: 12

3️⃣ MESSAGING
   Messages SENT [0]: 6
   REPLIES received [0]: 4
   → Reply rate: 66.67%

4️⃣ CONVERSATIONS
   NEW conversations started [0]: 2
   EXISTING conversations continued [0]: 3
   UNMATCHES [0]: 1
   Total ACTIVE matches (current count) [0]: 28

5️⃣ APP USAGE
   Number of SESSIONS (times opened app) [1]: 2
   Total TIME spent (minutes) [15]: 25

6️⃣ NOTES
   Any notes or observations? []: Tested new primary photo

💾 Save these metrics? (Y/n): y
✅ Metrics saved successfully!
```

---

### 2. Weekly Analyzer (`analysis/weekly_analyzer.py`)

**Purpose:** Analyzes daily data and generates weekly summaries with insights.

**Usage:**

```bash
# Analyze current month
python3 scripts/analysis/weekly_analyzer.py

# Analyze specific month
python3 scripts/analysis/weekly_analyzer.py 2026 2
```

**Features:**
- Aggregates daily metrics into weekly summaries
- Calculates averages and percentages
- Generates insights and recommendations
- Identifies trends and warning signs

**Output Example:**

```
📊 TINDER WEEKLY ANALYZER
   Analyzing: 2026-02

✅ Loaded 14 days of data

======================================================================
📅 WEEK OF 2026-02-03
======================================================================

📱 ACTIVITY (7 days active)
   • Total swipes: 735
   • Right swipes: 184 (25.03%)
   • Sessions: 14
   • Total time: 175 minutes (12.5 min/session)

💑 MATCHES
   • New matches: 18
   • Match rate: 9.78%
   • Avg per day: 2.57
   • Unmatches: 3
   • Net new: 15
   • Total active: 42

💬 CONVERSATIONS
   • Messages sent: 24
   • Replies received: 16
   • Reply rate: 66.67%
   • New conversations: 12
   • Active conversations: 18

======================================================================

💡 INSIGHTS & RECOMMENDATIONS
   ✅ Optimal right swipe rate (15-30%). Good selectiveness!
   ✅ Solid match rate (5-10%). Room for improvement.
   🎯 Great reply rate (>60%)! Your messages are working.
```

---

## Quick Start Guide

### Day 1: Setup

1. **Ensure Python 3 is installed:**
   ```bash
   python3 --version
   ```

2. **Make scripts executable (optional):**
   ```bash
   chmod +x scripts/data-collection/daily_tracker.py
   chmod +x scripts/analysis/weekly_analyzer.py
   ```

3. **Run first daily tracking:**
   ```bash
   python3 scripts/data-collection/daily_tracker.py
   ```

### Daily Routine (2-3 minutes)

1. At end of day, run daily tracker
2. Enter metrics from your Tinder session(s)
3. Review summary and save

### Weekly Routine (5 minutes)

1. Run weekly analyzer
2. Review insights and trends
3. Adjust strategy based on recommendations
4. Plan experiments for next week

---

## Best Practices

### For Daily Tracking:

**DO:**
- ✅ Track at the same time each day (e.g., before bed)
- ✅ Be honest with estimates (precision isn't critical)
- ✅ Add notes for any unusual events or changes
- ✅ Track consistently (even low-activity days)

**DON'T:**
- ❌ Obsess over exact swipe counts
- ❌ Skip days frequently
- ❌ Make multiple profile changes without noting them

### For Analysis:

- Run weekly analyzer every Sunday/Monday
- Look for trends over 3-4 weeks (not day-to-day)
- Focus on match rate and reply rate as key metrics
- Compare week-over-week changes

---

## Data Privacy

**Important:**
- All data stays local on your machine
- No network connections or cloud uploads
- CSV files contain only metrics, no personal info
- Safe to share aggregated/anonymized data for research

---

## Troubleshooting

### Script won't run

```bash
# Make sure you're in the project root
cd /path/to/tinder-optimization

# Run with explicit python3
python3 scripts/data-collection/daily_tracker.py
```

### CSV file not found error

- Scripts auto-create directories and files
- Ensure you have write permissions in `data/metrics/`
- Check that you're running from project root

### Invalid data error

- Enter numeric values only (except Notes field)
- Use -1 for N/A on Incoming Likes if no Gold
- Leave fields blank to use default value

---

## Extending the Scripts

### Adding Custom Metrics

Edit `daily_tracker.py`:

1. Add new field to `collect_metrics()` method
2. Add field to CSV headers
3. Update summary display

### Custom Analysis

Create new analyzer in `analysis/`:

```python
from pathlib import Path
import csv

# Load data
data_dir = Path(__file__).parent.parent.parent / "data" / "metrics"
# ... your analysis code
```

---

## Future Enhancements

**Planned features:**
- [ ] Visualization scripts (charts, graphs)
- [ ] A/B test result calculator
- [ ] Match quality analyzer
- [ ] Experiment tracker integration
- [ ] Export reports (Markdown, PDF)
- [ ] Data backup/sync tools

---

## Examples & Templates

### Example Daily Data Flow

```
1. Use Tinder throughout the day
2. Mental note of approximate swipes and matches
3. End of day: run daily_tracker.py
4. Enter metrics (2 minutes)
5. Data saved automatically
6. End of week: run weekly_analyzer.py
7. Review insights (5 minutes)
8. Adjust strategy for next week
```

### Weekly Optimization Workflow

```
Sunday:
- Run weekly analyzer
- Compare to last week
- Identify what worked / what didn't
- Plan one change for upcoming week

Monday-Saturday:
- Track daily metrics
- Maintain consistent behavior
- Note any experiments or changes

Repeat:
- Iterate and optimize over 4-6 weeks
- Build data-driven profile strategy
```

---

## Support & Questions

For issues or feature requests:
1. Check this README first
2. Review script comments/docstrings
3. Check `/research/` documentation
4. Open an issue or discussion

---

## Quick Commands Reference

```bash
# Daily tracking
python3 scripts/data-collection/daily_tracker.py

# Weekly analysis (current month)
python3 scripts/analysis/weekly_analyzer.py

# Weekly analysis (specific month)
python3 scripts/analysis/weekly_analyzer.py 2026 2

# Make executable (one-time)
chmod +x scripts/**/*.py

# Then run with:
./scripts/data-collection/daily_tracker.py
```

---

**Version:** 1.0  
**Last Updated:** February 2026  
**Status:** Active Development
