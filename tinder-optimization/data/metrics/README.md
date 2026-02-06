# Metrics Tracking System

## Overview

This directory contains templates and guidelines for tracking Tinder performance metrics systematically.

---

## Why Track Metrics?

1. **Establish baselines** - Know your starting point
2. **Measure experiments** - Validate what works and what doesn't
3. **Identify trends** - Spot patterns over time
4. **Optimize strategy** - Data-driven decision making
5. **Track progress** - Monitor improvement trajectory

---

## Tracking Files

### Daily Tracking
- **File:** `daily-tracking-template.csv`
- **Frequency:** Daily (at end of each day)
- **Time commitment:** 2-3 minutes per day
- **Purpose:** Granular data for experiment validation

### Weekly Summary
- **File:** `weekly-summary-template.csv`
- **Frequency:** Weekly (every Sunday or Monday)
- **Time commitment:** 5 minutes per week
- **Purpose:** High-level trend analysis

### Match Quality Log
- **File:** `match-quality-log.csv`
- **Frequency:** After each match review session
- **Purpose:** Track subjective match quality

---

## Metrics Definitions

### Daily Metrics

| Metric | Definition | How to Measure |
|--------|------------|----------------|
| **Swipes_Left** | Number of left swipes (pass) | Count manually or estimate |
| **Swipes_Right** | Number of right swipes (like) | Count manually or estimate |
| **Total_Swipes** | Left + Right swipes | Sum of left and right |
| **Right_Swipe_Percentage** | (Right/Total) × 100 | Percentage calculation |
| **Matches_Received** | New matches today | Count from Tinder matches |
| **Match_Rate_Percentage** | (Matches/Right_Swipes) × 100 | Conversion rate |
| **Incoming_Likes** | Likes received (Gold only) | From Tinder Gold "Likes You" |
| **Messages_Sent** | Messages sent to matches | Count messages sent |
| **Replies_Received** | Replies to your messages | Count replies received |
| **Reply_Rate_Percentage** | (Replies/Messages_Sent) × 100 | Response rate |
| **New_Conversations** | Matches that led to conversation | Count new active chats |
| **Existing_Conversations** | Continued conversations | Ongoing active chats |
| **Unmatches** | Matches that unmatched you | Count unmatches |
| **Total_Active_Matches** | Current match count | Total in your match list |
| **Session_Count** | Number of times opened app | Count sessions |
| **Total_Minutes** | Total time in app | Estimate or use screen time |
| **Notes** | Observations, changes, events | Free text |

---

### Weekly Metrics

| Metric | Definition | Calculation |
|--------|------------|-------------|
| **Total_Swipes** | Sum of all swipes | Sum of daily swipes |
| **Right_Swipes** | Sum of right swipes | Sum of daily right swipes |
| **Right_Swipe_Percentage** | Average selectiveness | (Total_Right/Total_Swipes) × 100 |
| **Total_Matches** | Matches this week | Sum of daily matches |
| **Match_Rate** | Overall conversion | (Total_Matches/Right_Swipes) × 100 |
| **Avg_Matches_Per_Day** | Daily average | Total_Matches / Days_Active |
| **Messages_Sent** | Total messages | Sum of daily messages |
| **Replies_Received** | Total replies | Sum of daily replies |
| **Reply_Rate** | Response rate | (Replies/Messages) × 100 |
| **Conversations_Started** | New chats | Sum of new conversations |
| **Conversations_Active** | Ongoing chats | Active at end of week |
| **Unmatches** | Total unmatches | Sum of weekly unmatches |
| **Net_New_Matches** | Net growth | Matches - Unmatches |
| **Total_Active_Matches** | Current total | Count at week end |
| **Avg_Session_Duration** | Minutes per session | Total_Minutes / Session_Count |
| **Total_App_Time** | Weekly usage | Sum of daily minutes |
| **Days_Active** | Days you used app | Count of active days |
| **Match_Quality_Score_Avg** | Subjective quality | Average of quality ratings |

---

## How to Track

### Method 1: Manual Tracking (Recommended)

**Daily routine (2-3 minutes):**
1. At end of day, open tracking spreadsheet
2. Fill in today's metrics from memory/notes
3. Tinder doesn't provide detailed analytics, so estimate swipes
4. Count matches, messages, replies from app
5. Add any notes about changes or observations

**Tips:**
- Keep a note during the day if you want precision
- Don't obsess over exact swipe counts - estimates are fine
- Focus on matches and conversations (more important metrics)
- Consistency matters more than perfection

---

### Method 2: Note-Taking During Use

**If you want more accuracy:**
1. Open notes app alongside Tinder
2. Keep running tally of swipes (tally marks)
3. Note matches as they happen
4. Log at end of each session

---

### Method 3: Screenshot Method

**For experiments:**
1. Screenshot match count before session
2. Screenshot match count after session
3. Screenshot "Likes You" count (if Gold)
4. Calculate differences
5. Save screenshots in `data/raw/screenshots/`

---

## Recommended Tracking Workflow

### Daily (2-3 minutes)
1. Open `daily-tracking-YYYY-MM.csv`
2. Fill in today's row
3. Calculate percentages
4. Add notes if anything significant happened

### Weekly (5 minutes)
1. Review daily data
2. Calculate weekly totals
3. Fill in `weekly-summary-YYYY.csv`
4. Assess overall trends
5. Plan next week's strategy

### Monthly (15 minutes)
1. Review all weekly summaries
2. Create monthly analysis
3. Assess experiment results
4. Plan next experiments
5. Update optimization strategy

---

## Data Analysis

### Key Trends to Watch

**Positive indicators:**
- ↑ Match rate percentage increasing
- ↑ Reply rate improving
- ↑ Match quality scores rising
- ↑ Conversations staying active longer
- ↓ Unmatch rate decreasing

**Warning signs:**
- ↓ Match rate declining >20%
- ↓ Reply rate dropping
- ↑ Unmatch rate increasing
- ↓ Match quality declining
- Profile staleness (no metric improvement)

---

### Week-over-Week Comparison

**Calculate percentage changes:**

```
% Change = ((New Value - Old Value) / Old Value) × 100
```

**Example:**
- Last week: 5 matches
- This week: 7 matches
- Change: ((7-5)/5) × 100 = +40%

---

## Data Storage Organization

```
/data/metrics/
├── README.md (this file)
├── daily-tracking-template.csv (blank template)
├── weekly-summary-template.csv (blank template)
├── match-quality-log.csv (blank template)
├── 2026/
│   ├── daily-tracking-2026-02.csv (February daily data)
│   ├── daily-tracking-2026-03.csv (March daily data)
│   ├── weekly-summary-2026-Q1.csv (Q1 weekly summaries)
│   └── monthly-analysis-2026-02.md (February analysis)
└── historical/
    └── [older data archives]
```

---

## Privacy & Security

**Important:**
- Keep data files local or in private cloud storage
- Don't share raw data publicly (anonymize if sharing)
- Match quality logs may contain sensitive info
- Use initials or codes instead of names

---

## Metric Benchmarks

### Typical Male User Ranges (Hypothesis)

| Metric | Low | Average | High | Elite |
|--------|-----|---------|------|-------|
| Right Swipe % | 5-10% | 15-25% | 30-40% | 10-20% |
| Match Rate | 0-2% | 3-7% | 8-15% | 15-30% |
| Reply Rate | 20-30% | 40-50% | 60-70% | 70-85% |
| Matches/Week | 0-2 | 3-8 | 9-20 | 20+ |

*Note: These are rough estimates and vary greatly by location, age, profile quality, etc.*

---

## Quick Start Guide

### Day 1: Setup
1. Copy `daily-tracking-template.csv` to `2026/daily-tracking-2026-02.csv`
2. Copy `weekly-summary-template.csv` to `2026/weekly-summary-2026-Q1.csv`
3. Set up spreadsheet software (Excel, Google Sheets, etc.)

### Day 1-14: Establish Baseline
1. Track daily for 2 weeks
2. Don't make major profile changes
3. Maintain consistent behavior
4. Calculate baseline averages

### Week 3+: Start Optimizing
1. Continue daily tracking
2. Implement one change at a time
3. Run experiments for 1-2 weeks each
4. Compare to baseline
5. Keep what works, discard what doesn't

---

## Tools & Resources

**Recommended tools:**
- **Excel/Google Sheets** - Best for most users
- **Notion** - Good for integrated tracking + notes
- **Custom scripts** - See `/scripts/data-collection/` for automation

**Visualization:**
- Create charts of weekly match rate trends
- Plot right swipe % vs match rate
- Graph match quality over time
- See `/scripts/visualization/` for examples

---

## FAQ

**Q: Do I have to track every single day?**
A: No, but consistency improves data quality. Even 5-6 days per week is valuable.

**Q: What if I forget to track?**
A: Fill in best estimates. Note in the Notes column that it's an estimate.

**Q: How long until I see trends?**
A: Minimum 2 weeks for initial patterns, 4-6 weeks for clear trends.

**Q: What's the most important metric?**
A: **Match rate** (matches per right swipe) - it's the ultimate success measure.

**Q: Should I track if I have Tinder Gold?**
A: YES! Gold provides extra data (Likes You count) which is very valuable.

---

## Next Steps

1. ✅ Read this guide
2. ⬜ Set up tracking files
3. ⬜ Start daily tracking
4. ⬜ Establish 2-week baseline
5. ⬜ Begin experiments
6. ⬜ Analyze and optimize

---

**Version:** 1.0  
**Last Updated:** February 2026  
**Maintained by:** Research Team
