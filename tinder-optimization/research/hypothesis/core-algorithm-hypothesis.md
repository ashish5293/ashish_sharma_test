# Core Algorithm Hypothesis

## Overview

This document outlines the central hypothesis about how Tinder's recommendation and ranking algorithm likely functions.

---

## Primary Hypothesis: Multi-Factor Desirability Scoring System

We hypothesize that Tinder uses a **dynamic, multi-factor scoring model** (commonly referred to as "ELO-like" or desirability score) that determines:

1. How often a profile appears in other users' stacks
2. The quality/desirability tier of users who see your profile
3. Your ranking position within swipe queues
4. Eligibility for algorithmic boosts or promotions

---

## Core Scoring Components

### 1. Static Profile Quality Score (30-40% weight hypothesis)

**Factors:**
- Photo quality and composition
- Number of photos (completeness)
- Bio presence and quality
- Profile completeness (education, job, interests)
- Verification status
- Linked social accounts

**Hypothesis:** This is your baseline attractiveness as perceived by the platform's models and user responses.

---

### 2. Behavioral Engagement Score (25-35% weight hypothesis)

**Factors:**
- Swipe selectiveness (right swipe ratio)
- App usage consistency
- Session frequency and duration
- Message response rate
- Conversation quality and length
- Profile maintenance habits

**Hypothesis:** The algorithm rewards users who engage authentically and consistently, not spam or game the system.

---

### 3. Success/Popularity Score (30-40% weight hypothesis)

**Factors:**
- Match rate (swipes → matches conversion)
- Incoming like rate (how many people swipe right on you)
- Incoming super-likes received
- Match retention (low unmatch rate)
- Message reply rate from matches
- Conversation conversion rate

**Hypothesis:** This is the most heavily weighted factor - users who generate successful interactions get boosted.

---

### 4. Trust/Security Score (5-10% weight hypothesis)

**Factors:**
- Account age and stability
- Device consistency
- Location patterns (normal vs suspicious)
- Report rate
- Account recreation frequency
- Violation history

**Hypothesis:** Accounts that appear trustworthy and non-spam get preferential treatment.

---

## Dynamic Score Updates

### Continuous Re-Scoring

The algorithm likely updates scores:
- **Real-time:** After each swipe session, match, or message
- **Daily:** Aggregated metrics recalculated
- **Weekly:** Longer-term trend analysis
- **Triggered:** Major profile changes cause immediate re-evaluation

---

### Score Momentum

**Upward Momentum:**
- Recent success → increased visibility → more success (virtuous cycle)
- Algorithm tests improved profiles at higher tiers

**Downward Momentum:**
- Recent poor performance → decreased visibility → fewer opportunities
- May trigger "rescue" boosts or resets

---

## Tier-Based Matching System

### Hypothesis: Stratified User Pools

Users are likely grouped into desirability tiers:

- **Tier 1 (Top 5%):** Ultra-high performers, shown to other top-tier users
- **Tier 2 (Top 20%):** High performers, broad exposure
- **Tier 3 (Middle 50%):** Average performers, standard visibility
- **Tier 4 (Bottom 25%):** Low performers, limited visibility
- **Tier 5 (Bottom 5%):** Penalized accounts, shadow-banned, or flagged

**Matching preference:** Algorithm preferentially shows you profiles in your tier ±1 tier.

---

## Special Algorithmic States

### 1. New Account Boost ("Noob Boost")

**Duration:** ~24-72 hours (hypothesis)

**Effect:**
- Temporary visibility increase
- Shown to wider audience
- Higher-tier exposure
- Grace period for establishing baseline score

**Purpose:** 
- Give new users a positive first experience
- Quickly gather data on user's true desirability level
- Encourage immediate engagement

---

### 2. Profile Refresh Boost

**Trigger:** Major profile update (new photos, complete bio rewrite)

**Duration:** ~24-48 hours (hypothesis)

**Effect:**
- Temporary visibility spike
- Re-evaluation by algorithm
- Shown to previous matchers again

---

### 3. Location Change Boost

**Trigger:** Geographic relocation or travel

**Duration:** ~12-48 hours (hypothesis)

**Effect:**
- "New to area" badge
- Higher visibility in new location
- Fresh audience exposure

---

### 4. Inactivity Penalty & Return Boost

**Inactivity Effect:**
- Score decay after ~7 days of inactivity
- Progressive visibility reduction
- Lower tier placement

**Return Boost:**
- Small visibility increase upon return (first 24 hours)
- Attempt to re-engage dormant user
- Opportunity to rebuild score

---

### 5. Shadow Ban / Penalty State

**Triggers:**
- Mass right-swiping (>80-90% right swipe rate sustained)
- Spam messaging patterns
- High report rate
- Account recreation abuse
- ToS violations

**Effect:**
- Severe visibility reduction
- Shown only to bottom-tier profiles
- May appear to function normally but receive no/few matches
- Can be temporary or permanent

---

## Marketplace Context Variables

### The algorithm adjusts expectations based on:

1. **Gender:** Male profiles face higher competition, stricter scoring
2. **Age:** Different standards and competition levels per age bracket
3. **Location:** Urban (more options) vs rural (limited pool)
4. **Time:** Peak hours (higher competition) vs off-hours
5. **Season:** Dating season trends (cuffing season, summer, etc.)

---

## Optimization Implications

### To maximize score:

1. **Optimize static factors first** - Get profile fundamentals right
2. **Establish consistent behavior** - Regular, authentic engagement
3. **Generate successful interactions** - Focus on quality over quantity
4. **Maintain trust signals** - Avoid suspicious patterns
5. **Leverage boost windows** - Time major updates strategically
6. **Avoid penalties** - Stay within normal usage patterns

---

## Testing This Hypothesis

### Validation Approaches:

1. **A/B Testing:** Isolate variables and measure impact
2. **Cohort Analysis:** Compare different user strategies
3. **Temporal Analysis:** Track score changes over time
4. **Cross-User Studies:** Compare similar profiles with different behaviors
5. **Platform Updates:** Monitor announced algorithm changes

---

## Confidence Levels

| Hypothesis Component | Confidence Level | Evidence Basis |
|---------------------|------------------|----------------|
| Multi-factor scoring exists | Very High | Industry standard, matches user experience |
| Noob boost exists | High | Widespread user reports, clear pattern |
| Swipe selectiveness matters | High | Confirmed by platform statements |
| ELO-like tier system | Medium-High | Common in matching platforms |
| Specific weight percentages | Low | Pure hypothesis, needs testing |
| Exact boost durations | Low | Anecdotal, needs empirical testing |

---

## Open Questions

1. **What is the exact mathematical model?** (ELO, ML-based, hybrid?)
2. **How quickly do scores update?** (Real-time vs batched?)
3. **Is there score decay over time?** (Staying static vs gradual reduction?)
4. **Do premium features provide lasting benefits?** (Beyond temporary boosts?)
5. **How does the algorithm handle edge cases?** (New locations, age changes, etc.)
6. **Is there A/B testing on users?** (Different users seeing different algorithm versions?)

---

## Related Documents

- [Popularity Scoring Model](./popularity-scoring-model.md)
- [Boost and Penalty Triggers](./boost-penalty-triggers.md)
- [Behavioral Optimization Variables](../variables/behavioral-variables.md)

---

**Version:** 1.0  
**Last Updated:** February 2026  
**Status:** Active Hypothesis - Requires Empirical Validation
