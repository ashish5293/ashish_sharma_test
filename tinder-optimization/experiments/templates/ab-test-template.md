# A/B Test Template

## Test Overview

**Test ID:** AB-[YYYYMMDD]-[Number]  
**Test Name:** [Descriptive Name]  
**Type:** [ ] Photo Test | [ ] Bio Test | [ ] Behavior Test | [ ] Other  
**Start Date:** [YYYY-MM-DD]  
**End Date:** [YYYY-MM-DD]  
**Duration:** [X weeks]  
**Status:** [ ] Planning | [ ] Active | [ ] Completed

---

## Test Design

### Condition A (Control)
**Description:** [Current state / baseline condition]

**Details:**
- [Specific details of condition A]
- [What stays the same]

### Condition B (Variant)
**Description:** [Test state / what's changing]

**Details:**
- [Specific details of condition B]
- [What's different from A]

### Test Protocol
- **Switch timing:** Every [X days/weeks]
- **Total rotations:** [Number of A/B switches]
- **Order:** A → B → A → B (or B → A → B → A for counterbalancing)

---

## Hypothesis

**Primary hypothesis:**
[What you expect condition B to do better/worse than A]

**Reasoning:**
[Why you think this will happen]

**Success criteria:**
[What result would make you choose B over A?]
Example: "B must show >20% improvement in match rate to be worth the change"

---

## Metrics to Track

### Primary Metric
- **Metric:** [e.g., Match rate per 100 swipes]
- **Target:** [What would constitute success]

### Secondary Metrics
1. [Metric 2]
2. [Metric 3]
3. [Metric 4]

---

## Testing Schedule

| Period | Condition | Start Date | End Date | Days |
|--------|-----------|------------|----------|------|
| Baseline | A | [Date] | [Date] | 7 |
| Test 1 | B | [Date] | [Date] | 7 |
| Test 2 | A | [Date] | [Date] | 7 |
| Test 3 | B | [Date] | [Date] | 7 |

**Total test duration:** [X weeks]

---

## Data Collection

### Daily Tracking (Both Conditions)
- Date
- Swipes given
- Matches received
- Match rate
- Messages sent
- Replies received
- Profile views (if available)

### Condition-Specific Notes
- Which condition is active
- Any external factors
- Subjective observations

---

## Results

### Condition A Results

| Metric | Period 1 | Period 2 | Average |
|--------|----------|----------|---------|
| Matches per week | | | |
| Match rate (%) | | | |
| Reply rate (%) | | | |
| Match quality (1-10) | | | |

### Condition B Results

| Metric | Period 1 | Period 2 | Average |
|--------|----------|----------|---------|
| Matches per week | | | |
| Match rate (%) | | | |
| Reply rate (%) | | | |
| Match quality (1-10) | | | |

### Comparison

| Metric | Condition A | Condition B | Difference | % Change | Winner |
|--------|-------------|-------------|------------|----------|---------|
| Matches per week | | | | | |
| Match rate (%) | | | | | |
| Reply rate (%) | | | | | |
| Match quality | | | | | |

---

## Statistical Analysis

**Sample sizes:**
- Condition A: [N swipes, M matches]
- Condition B: [N swipes, M matches]

**Significance:**
- [ ] Results are consistent across both test periods
- [ ] Difference is substantial (>15%)
- [ ] Pattern is clear and repeatable

**Confidence level:**
- [ ] High confidence (clear winner, large difference)
- [ ] Medium confidence (winner but small difference)
- [ ] Low confidence (results too close or inconsistent)

---

## Winner: [ ] A | [ ] B | [ ] Tie/Inconclusive

**Reasoning:**
[Explain why this condition won or why results were inconclusive]

---

## Qualitative Observations

### Condition A Observations
[What did you notice during A periods?]

### Condition B Observations
[What did you notice during B periods?]

### Subjective Preference
[Which did you personally prefer and why?]

---

## Decision

**Final decision:**
- [ ] Implement B permanently (clear winner)
- [ ] Keep A (B didn't improve or made worse)
- [ ] Test further (interesting but needs more data)
- [ ] Try a variation (neither was optimal)

**Action items:**
1. [What to do based on results]
2. [Any follow-up tests needed]

---

## Learnings & Insights

**What we learned:**
1. [Key learning 1]
2. [Key learning 2]
3. [Key learning 3]

**Future test ideas:**
- [Related test idea 1]
- [Related test idea 2]

---

## Confounding Factors

**Potential confounds:**
- [ ] Time of month (early vs late month dating activity)
- [ ] Day of week patterns
- [ ] Seasonal factors
- [ ] Profile shown to different user pools in each condition
- [ ] External events (holidays, etc.)

---

## Test Log

### [Date] - Condition A Period 1
- [Daily notes and observations]

### [Date] - Condition B Period 1
- [Daily notes and observations]

### [Date] - Condition A Period 2
- [Daily notes and observations]

### [Date] - Condition B Period 2
- [Daily notes and observations]

---

## Attachments

**Documentation:**
- [ ] Condition A screenshot/documentation
- [ ] Condition B screenshot/documentation
- [ ] Raw data export
- [ ] Analysis spreadsheet

**File locations:**
- Condition A: `[file path]`
- Condition B: `[file path]`
- Data: `data/metrics/[AB-TEST-ID].csv`

---

## Metadata

**Created by:** [Your initials]  
**Test category:** [Photos/Bio/Behavior/etc.]  
**Related tests:** [Links to similar tests]  
**Tags:** [#ab-test #photos #primary etc.]

---

## Template Version: 1.0
**Last Updated:** February 2026
