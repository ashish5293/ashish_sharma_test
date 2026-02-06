# 5️⃣ Popularity / Desirability Modeling

## Overview

This document explores how to approximate Tinder's internal scoring metrics and understand the factors that contribute to profile ranking.

---

## 🎯 Core Scoring Hypothesis

Tinder likely uses a **dynamic Elo-like rating system** where each profile has a "desirability score" that updates based on interactions.

### Elo System Basics

Traditional Elo (from chess):
- Players start with baseline rating
- Beating higher-rated player = big rating gain
- Beating lower-rated player = small rating gain
- Losing to lower-rated player = big rating loss

Applied to Tinder:
- **You receive a like from high-value profile** = score increase
- **You receive a like from low-value profile** = minimal/no score change
- **High-value profile passes on you** = score decrease
- **Low-value profile passes on you** = minimal/no score change

---

## 📊 Likely Scoring Components

### 1. Like-to-View Ratio

**Definition**: Percentage of people who like you after seeing your profile

**Formula**: 
```
Like Rate = (Incoming Likes / Profile Views) × 100
```

**Importance**: HIGH - Primary indicator of profile attractiveness

**Benchmarks** (estimated):
- Top tier: >30% like rate
- Upper tier: 15-30%
- Middle tier: 5-15%
- Lower tier: 2-5%
- Bottom tier: <2%

**Optimization levers**:
- Photo quality and selection
- First photo optimization
- Profile completeness
- Bio appeal

---

### 2. Match-to-Like Ratio

**Definition**: Of the people you swipe right on, what percentage results in matches

**Formula**:
```
Match Rate = (Matches / Right Swipes) × 100
```

**Importance**: HIGH - Indicates mutual interest level

**Benchmarks** (estimated):
- Excellent: >10%
- Good: 5-10%
- Average: 2-5%
- Below average: <2%

**Factors affecting this**:
- Your selectiveness
- Your desirability score
- Profile quality
- Target market alignment

---

### 3. Conversation Success Rate

**Definition**: Percentage of matches leading to meaningful conversations

**Metrics**:
```
Reply Rate = (Matches Who Reply / First Messages) × 100

Engagement Rate = (Conversations >5 Messages / Total Matches) × 100

Retention Rate = (Matches Active >7 Days / Total Matches) × 100
```

**Importance**: MEDIUM-HIGH - Signals quality interactions

**Hypothesis**: Algorithm may reward users who generate successful conversations

**Target benchmarks**:
- Reply rate: >50%
- Engagement rate: >30%
- Retention rate: >60%

---

### 4. Incoming Interest from High-Performing Profiles

**Definition**: Likes/matches from profiles with high desirability scores

**Hypothesis**: Getting liked by high-value profiles significantly boosts your score

**Mechanism** (theorized):
- Each incoming like weighted by sender's score
- High-value like = +50 points
- Average-value like = +10 points
- Low-value like = +2 points

**Implication**: Quality of incoming likes matters more than quantity

**Strategy**: Optimize profile to attract higher-tier matches

---

### 5. Profile Dwell Time by Viewers

**Definition**: How long people spend looking at your profile before deciding

**Hypothesis**: Longer dwell time = more interesting profile = positive signal

**Factors affecting dwell time**:
- Multiple quality photos (viewers check all photos)
- Interesting bio (people read it)
- Linked Instagram (viewers browse)
- Compelling profile elements

**Target**: Maximize time spent on profile

**Strategy**: 
- Use 6-9 diverse photos
- Write engaging bio
- Link quality Instagram
- Create intrigue

---

### 6. Super-Like Frequency Received

**Definition**: How often people use Super Likes on your profile

**Importance**: HIGH - Super Likes are limited and intentional

**Hypothesis**: 
- Receiving Super Likes = strong positive signal
- May carry 5-10x weight of regular like

**Indicator**: If receiving Super Likes regularly, profile is in upper tiers

**Note**: Not actionable directly, but good performance indicator

---

### 7. Match Survival Duration

**Definition**: How long matches remain active before unmatch/ghosting

**Metrics**:
```
Average Match Lifespan = Total Match-Days / Total Matches

7-Day Survival Rate = Matches Active After 7 Days / Total Matches
```

**Importance**: MEDIUM - Indicates match quality and satisfaction

**Hypothesis**: Users with high match retention may receive ranking boost

**Target**:
- Average lifespan: >14 days
- 7-day survival: >70%

**Optimization**:
- Better match selectiveness
- Improved messaging quality
- Stronger profile-personality alignment

---

## 🧮 Composite Desirability Score Model

### Theoretical Score Calculation

```
Desirability Score = 
  (Like Rate × 30) +
  (Match Rate × 25) +
  (Weighted Incoming Likes × 20) +
  (Conversation Success × 15) +
  (Profile Completeness × 5) +
  (Account Trust × 5)
```

**Components explained**:

1. **Like Rate** (30% weight)
   - Core attractiveness metric
   - Incoming likes per 100 views

2. **Match Rate** (25% weight)
   - Mutual interest indicator
   - Matches per 100 right swipes

3. **Weighted Incoming Likes** (20% weight)
   - Quality of profiles liking you
   - High-value likes weighted higher

4. **Conversation Success** (15% weight)
   - Reply rate + engagement rate + retention
   - Indicates genuine connection quality

5. **Profile Completeness** (5% weight)
   - Photos, bio, verification, linked accounts
   - Binary: complete or incomplete

6. **Account Trust** (5% weight)
   - Verification status
   - Account age and stability
   - Absence of red flags

---

## 📈 Score Dynamics

### Score Updates

**Real-time updates**:
- Immediate when receiving likes/matches
- Immediate when getting passed on
- Immediate for Super Likes received

**Batch updates** (hourly/daily):
- Conversation success metrics
- Match retention rates
- Aggregate performance trends

**Periodic re-evaluation** (weekly):
- Overall tier placement
- Long-term trend analysis
- Marketplace position adjustment

---

### Score Decay Mechanisms

**Inactivity decay**:
- 3-7 days inactive: -5% score
- 7-14 days inactive: -10% score
- 14-30 days inactive: -20% score
- >30 days inactive: -40% score (potential tier drop)

**Performance decay**:
- Declining match rate: Gradual score reduction
- Increasing unmatch rate: Accelerated decay
- Poor conversation success: Score penalty

**Strategy**: Maintain consistent activity to prevent decay

---

### Score Boost Mechanisms

**New profile boost**:
- Duration: 7-14 days
- Magnitude: +30-50% visibility
- Purpose: Give new users initial exposure

**Profile update boost**:
- Triggered by: Photo updates, bio refresh
- Duration: 3-7 days
- Magnitude: +10-20% visibility
- Frequency limit: Effectiveness diminishes with overuse

**Momentum boost**:
- Triggered by: Sudden increase in incoming likes
- Creates positive feedback loop
- Duration: Variable based on sustained performance

**Premium boosts**:
- Boost feature: 30-minute massive visibility spike
- Super Boost: 3-hour enhanced visibility
- Platinum: Ongoing priority in stacks

---

## 🎯 Tier System Model

### Hypothesized Tier Structure

#### Tier 1: Top 5%
- **Characteristics**: Extremely high like rate (>30%)
- **Visibility**: Shown frequently, early in stacks
- **Match access**: Can match with any tier
- **Stability**: Hard to maintain, easy to drop

#### Tier 2: Upper 15%
- **Characteristics**: High like rate (15-30%)
- **Visibility**: Good exposure, regular placement
- **Match access**: Mostly Tier 1-3
- **Stability**: Relatively stable with good behavior

#### Tier 3: Middle 40%
- **Characteristics**: Average like rate (5-15%)
- **Visibility**: Standard exposure
- **Match access**: Primarily Tier 2-4
- **Stability**: Most users, stable tier

#### Tier 4: Lower 30%
- **Characteristics**: Below average like rate (2-5%)
- **Visibility**: Reduced exposure
- **Match access**: Primarily Tier 3-5
- **Movement**: Can improve with optimization

#### Tier 5: Bottom 10%
- **Characteristics**: Low like rate (<2%)
- **Visibility**: Minimal exposure
- **Match access**: Limited
- **Issues**: May have profile or behavioral penalties

---

### Tier Mobility

**Moving up**:
- Consistent performance improvement
- Sustained increase in incoming likes
- Profile optimization
- Improved conversation success
- Timeline: 4-8 weeks for one tier jump

**Moving down**:
- Declining performance metrics
- Inactivity periods
- Poor conversation success
- Behavioral red flags
- Timeline: Can be rapid (2-3 weeks)

**Strategy**: Focus on gradual, sustained improvement rather than quick fixes

---

## 📊 Performance Tracking Methodology

### Metrics to Track

#### Daily Metrics
- [ ] Number of matches
- [ ] Estimated new likes received (from "Likes You" if visible)
- [ ] Messages sent
- [ ] Replies received
- [ ] App session count and duration

#### Weekly Metrics
- [ ] Total matches this week
- [ ] Match rate (if swipe count tracked)
- [ ] Reply rate percentage
- [ ] Active conversations count
- [ ] Matches unmatched

#### Monthly Metrics
- [ ] Total matches this month
- [ ] Month-over-month trend
- [ ] Match quality assessment
- [ ] Conversation success rate
- [ ] Average match duration
- [ ] Profile optimization changes made

---

### Scoring Yourself

#### Estimating Your Current Score

**Method 1: Match Rate Analysis**
- Track matches per day over 2 weeks
- Compare to benchmark ranges
- Estimate tier placement

**Method 2: Match Quality Analysis**
- Assess quality of incoming matches
- High quality = likely in upper tiers
- Low engagement = likely in lower tiers

**Method 3: Response Rate Indicator**
- >60% reply rate = strong profile (Tier 1-2)
- 40-60% reply rate = good profile (Tier 2-3)
- 20-40% reply rate = average profile (Tier 3-4)
- <20% reply rate = weak profile (Tier 4-5)

**Method 4: Likes You Feature** (if premium)
- High daily incoming likes = upper tiers
- Moderate incoming likes = middle tiers
- Low incoming likes = lower tiers

---

### Creating Your Performance Dashboard

#### Template Tracking Sheet

```
Date: [Date]
Matches Today: [#]
Active Conversations: [#]
Messages Sent: [#]
Replies Received: [#]
New Likes (if visible): [#]
App Sessions: [#]
Profile Changes: [Y/N - describe]
Notes: [observations]
```

#### Weekly Summary

```
Week of [Date]
Total Matches: [#]
Match Rate: [%] (if tracking swipes)
Reply Rate: [%]
Best Performing Day: [Day]
Match Quality: [1-10 scale]
Observations: [trends, patterns]
Action Items: [optimizations to test]
```

---

## 🧪 Score Optimization Strategy

### Phase 1: Establish Baseline (Weeks 1-2)
- Track all metrics consistently
- No major changes
- Understand current performance
- Identify weakest areas

### Phase 2: Profile Optimization (Weeks 3-6)
- Improve photos (test different primary photo)
- Optimize bio
- Complete verification
- Track impact on metrics

### Phase 3: Behavioral Optimization (Weeks 7-10)
- Refine swiping selectiveness
- Improve messaging quality
- Optimize usage patterns
- Monitor score indicators

### Phase 4: Sustained Performance (Weeks 11+)
- Maintain winning strategies
- Continue minor optimizations
- Track long-term trends
- Periodic refresh cycles

---

## 🎯 Key Takeaways

1. **Score is multi-factorial** - No single action determines ranking
2. **Incoming interest quality matters most** - Not just quantity of likes
3. **Consistency is rewarded** - Sustained performance beats sporadic spikes
4. **Conversations matter** - Not just matching, but engaging successfully
5. **Profile quality is foundation** - Behavior optimizations build on profile strength
6. **Tier mobility is possible** - Systematic improvement works over time

---

## Next Steps

→ See [Algorithm Triggers](./06-algorithm-triggers.md) for boost/penalty mechanisms  
→ See [Testing Framework](./08-testing-framework.md) for experimentation methodology
