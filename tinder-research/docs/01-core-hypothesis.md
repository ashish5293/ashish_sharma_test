# 1️⃣ Core Hypothesis

## Overview

Tinder likely ranks profiles using a **multi-factor desirability and engagement scoring model** that continuously updates based on user behavior and interaction patterns.

---

## Ranking Model Components

### 1. Profile Attractiveness Signals
- Photo quality and composition
- Profile completeness
- Bio quality and personality signals
- Demographic presentation
- Verification status

### 2. User Behavior Patterns
- Swiping selectiveness
- Activity consistency
- App usage frequency
- Session duration patterns
- Engagement timing

### 3. Interaction Success Metrics
- Match rate (matches per like sent)
- Incoming like rate
- Conversation initiation rate
- Message response rate
- Match retention duration

### 4. Account Trustworthiness
- Account age and stability
- Verification status
- Device and location consistency
- Absence of spam-like behavior
- Report/unmatch frequency

### 5. Activity Consistency
- Regular app usage
- Predictable engagement patterns
- Absence of long dormancy periods
- Consistent daily activity

### 6. Marketplace Supply/Demand Balance
- Local user density
- Gender ratio considerations
- Age bracket competition
- Geographic market dynamics
- Time-of-day activity patterns

---

## Scoring Model Hypothesis

Tinder likely employs a **dynamic Elo-like rating system** where:

1. **Initial Score** - New accounts receive a baseline score
2. **Interaction-Based Updates** - Score adjusts based on:
   - Who swipes right on you (their score matters)
   - Who you match with (quality over quantity)
   - Conversation success rates
   - Profile engagement metrics

3. **Decay Mechanisms** - Score may decay with:
   - Inactivity
   - Poor engagement rates
   - High unmatch rates
   - Spam-like behaviors

4. **Boost Mechanisms** - Score may increase with:
   - New profile optimization
   - Increased quality engagement
   - Verification completion
   - Premium feature usage

---

## Segmentation Hypothesis

Profiles are likely segmented into visibility tiers:

- **High Tier** - Shown frequently, early in stacks, to quality profiles
- **Mid Tier** - Standard visibility with marketplace-appropriate exposure
- **Low Tier** - Limited visibility, shown less frequently
- **Shadow Tier** - Severely limited exposure (penalty state)

---

## Matching Algorithm Hypothesis

When showing profiles in swipe stacks, Tinder likely considers:

1. **Score Compatibility** - Show profiles with similar desirability scores
2. **Preference Matching** - Consider age, distance, and preference filters
3. **Recency Balancing** - Mix new and active profiles
4. **Diversity Injection** - Occasional profiles outside typical matching range
5. **Premium Boosts** - Prioritize users with active boosts or premium features

---

## Update Frequency

The scoring model likely updates:

- **Real-time** for immediate actions (likes, matches, messages)
- **Hourly/Daily** for aggregated metrics
- **Weekly** for longer-term trend analysis
- **On major events** (profile edits, verification, etc.)

---

## Key Assumptions

This hypothesis assumes Tinder's goals are to:

1. Maximize user engagement and retention
2. Reward high-quality interactions
3. Maintain marketplace balance
4. Monetize through premium features
5. Prevent spam and low-effort behavior
6. Keep highly desirable users active on the platform

---

## Testing Implications

To validate this hypothesis:

- Monitor match rate changes over time
- Track correlation between behavior changes and outcomes
- A/B test profile variables
- Analyze timing of boosts and penalties
- Compare results across different market conditions

---

## Next Steps

→ See [Optimization Targets](./02-optimization-targets.md) to identify measurable outcomes
