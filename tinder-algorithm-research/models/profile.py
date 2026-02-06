"""
Profile optimization data models.

Models all profile-level variables that influence Tinder's ranking algorithm,
including demographic attributes, photo characteristics, bio quality,
and lifestyle signals.
"""

from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field, field_validator


# ---------------------------------------------------------------------------
# Enumerations
# ---------------------------------------------------------------------------

class EducationLevel(str, Enum):
    HIGH_SCHOOL = "high_school"
    SOME_COLLEGE = "some_college"
    BACHELORS = "bachelors"
    MASTERS = "masters"
    DOCTORATE = "doctorate"
    TRADE_SCHOOL = "trade_school"
    NOT_DISCLOSED = "not_disclosed"


class ProfessionCategory(str, Enum):
    TECH = "tech"
    FINANCE = "finance"
    MEDICAL = "medical"
    LEGAL = "legal"
    CREATIVE = "creative"
    TRADES = "trades"
    EDUCATION = "education"
    ENTREPRENEURSHIP = "entrepreneurship"
    SERVICE = "service"
    OTHER = "other"
    NOT_DISCLOSED = "not_disclosed"


class VerificationStatus(str, Enum):
    VERIFIED = "verified"
    UNVERIFIED = "unverified"
    PENDING = "pending"


class PhotoCategory(str, Enum):
    SOLO_PORTRAIT = "solo_portrait"
    SOLO_FULL_BODY = "solo_full_body"
    GROUP_SOCIAL = "group_social"
    ACTIVITY_OUTDOOR = "activity_outdoor"
    ACTIVITY_SPORT = "activity_sport"
    TRAVEL = "travel"
    PET = "pet"
    FORMAL = "formal"
    CASUAL = "casual"
    HUMOROUS = "humorous"


class PhotoQuality(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    PROFESSIONAL = "professional"


class FacialExpression(str, Enum):
    SMILING = "smiling"
    NEUTRAL = "neutral"
    LAUGHING = "laughing"
    SERIOUS = "serious"
    CANDID = "candid"


class BioTone(str, Enum):
    HUMOROUS = "humorous"
    WITTY = "witty"
    SINCERE = "sincere"
    ADVENTUROUS = "adventurous"
    INTELLECTUAL = "intellectual"
    MYSTERIOUS = "mysterious"
    DIRECT = "direct"
    MIXED = "mixed"


class SentimentScore(str, Enum):
    VERY_NEGATIVE = "very_negative"
    NEGATIVE = "negative"
    NEUTRAL = "neutral"
    POSITIVE = "positive"
    VERY_POSITIVE = "very_positive"


# ---------------------------------------------------------------------------
# Photo-level model
# ---------------------------------------------------------------------------

class PhotoData(BaseModel):
    """Represents a single photo and its analysed attributes."""

    position: int = Field(..., ge=1, le=9, description="Position in the photo array (1-9)")
    category: PhotoCategory
    quality: PhotoQuality
    facial_expression: Optional[FacialExpression] = None
    has_clear_face: bool = True
    is_solo: bool = True
    lighting_score: float = Field(0.5, ge=0.0, le=1.0, description="0=poor, 1=excellent")
    composition_score: float = Field(0.5, ge=0.0, le=1.0)
    outfit_formality: float = Field(0.5, ge=0.0, le=1.0, description="0=very casual, 1=very formal")
    environmental_context: Optional[str] = None
    upload_date: Optional[datetime] = None
    days_since_upload: Optional[int] = None


# ---------------------------------------------------------------------------
# Demographic attributes
# ---------------------------------------------------------------------------

class DemographicAttributes(BaseModel):
    """Demographic and identity variables that may influence filtering/ranking."""

    age: int = Field(..., ge=18, le=100)
    height_cm: Optional[int] = Field(None, ge=120, le=230)
    height_disclosed: bool = False
    education_level: EducationLevel = EducationLevel.NOT_DISCLOSED
    profession_category: ProfessionCategory = ProfessionCategory.NOT_DISCLOSED
    job_title: Optional[str] = None
    company: Optional[str] = None
    school: Optional[str] = None
    living_in: Optional[str] = None
    verification_status: VerificationStatus = VerificationStatus.UNVERIFIED
    linked_instagram: bool = False
    linked_spotify: bool = False
    instagram_follower_count: Optional[int] = None
    lifestyle_tags: list[str] = Field(default_factory=list)
    relationship_intent: Optional[str] = None  # e.g. "long_term", "casual", "unsure"


# ---------------------------------------------------------------------------
# Photo attributes (aggregate)
# ---------------------------------------------------------------------------

class PhotoAttributes(BaseModel):
    """Aggregate photo analysis for the profile."""

    photos: list[PhotoData] = Field(default_factory=list)
    total_count: int = Field(0, ge=0, le=9)
    solo_ratio: float = Field(0.0, ge=0.0, le=1.0)
    activity_diversity_score: float = Field(0.0, ge=0.0, le=1.0)
    avg_quality_score: float = Field(0.0, ge=0.0, le=1.0)
    avg_lighting_score: float = Field(0.0, ge=0.0, le=1.0)
    has_clear_face_first: bool = True
    outfit_variety_score: float = Field(0.0, ge=0.0, le=1.0)
    environment_variety_score: float = Field(0.0, ge=0.0, le=1.0)
    last_refresh_date: Optional[datetime] = None
    refresh_frequency_days: Optional[float] = None

    @field_validator("total_count", mode="before")
    @classmethod
    def compute_count(cls, v, info):
        photos = info.data.get("photos")
        if photos and v == 0:
            return len(photos)
        return v


# ---------------------------------------------------------------------------
# Bio attributes
# ---------------------------------------------------------------------------

class BioAttributes(BaseModel):
    """Bio text analysis variables."""

    bio_text: str = ""
    bio_length: int = 0
    word_count: int = 0
    has_bio: bool = False
    readability_score: float = Field(0.0, ge=0.0, le=1.0)
    tone: BioTone = BioTone.MIXED
    sentiment: SentimentScore = SentimentScore.NEUTRAL
    humor_score: float = Field(0.0, ge=0.0, le=1.0)
    originality_score: float = Field(0.0, ge=0.0, le=1.0)
    has_conversation_hooks: bool = False
    conversation_hook_count: int = 0
    contains_spam_patterns: bool = False
    contains_social_handles: bool = False
    emoji_count: int = 0
    keyword_tags: list[str] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# Lifestyle attributes
# ---------------------------------------------------------------------------

class LifestyleAttributes(BaseModel):
    """Lifestyle and interest tags that feed into matching preferences."""

    interests: list[str] = Field(default_factory=list)
    anthem_song: Optional[str] = None
    top_spotify_artists: list[str] = Field(default_factory=list)
    zodiac_sign: Optional[str] = None
    pets: Optional[str] = None
    drinking: Optional[str] = None
    smoking: Optional[str] = None
    workout: Optional[str] = None
    dietary: Optional[str] = None
    social_media_presence_score: float = Field(0.0, ge=0.0, le=1.0)


# ---------------------------------------------------------------------------
# Composite profile model
# ---------------------------------------------------------------------------

class ProfileData(BaseModel):
    """
    Complete profile snapshot used as input to the scoring engine.

    Aggregates all observable profile-level variables that are hypothesised
    to influence Tinder's internal ranking / desirability model.
    """

    profile_id: str
    snapshot_timestamp: datetime = Field(default_factory=datetime.utcnow)
    demographics: DemographicAttributes
    photos: PhotoAttributes = Field(default_factory=PhotoAttributes)
    bio: BioAttributes = Field(default_factory=BioAttributes)
    lifestyle: LifestyleAttributes = Field(default_factory=LifestyleAttributes)

    # Aggregate convenience properties
    @property
    def profile_completeness_score(self) -> float:
        """Estimate how 'complete' the profile is (0-1)."""
        score = 0.0
        weights = {
            "has_bio": 0.15,
            "photo_count_ok": 0.25,
            "verified": 0.10,
            "height_disclosed": 0.05,
            "has_job": 0.08,
            "has_school": 0.05,
            "has_instagram": 0.07,
            "has_spotify": 0.05,
            "has_interests": 0.10,
            "has_lifestyle_tags": 0.05,
            "has_relationship_intent": 0.05,
        }
        if self.bio.has_bio:
            score += weights["has_bio"]
        if self.photos.total_count >= 4:
            score += weights["photo_count_ok"]
        elif self.photos.total_count >= 2:
            score += weights["photo_count_ok"] * 0.5
        if self.demographics.verification_status == VerificationStatus.VERIFIED:
            score += weights["verified"]
        if self.demographics.height_disclosed:
            score += weights["height_disclosed"]
        if self.demographics.job_title:
            score += weights["has_job"]
        if self.demographics.school:
            score += weights["has_school"]
        if self.demographics.linked_instagram:
            score += weights["has_instagram"]
        if self.demographics.linked_spotify:
            score += weights["has_spotify"]
        if self.lifestyle.interests:
            score += weights["has_interests"]
        if self.demographics.lifestyle_tags:
            score += weights["has_lifestyle_tags"]
        if self.demographics.relationship_intent:
            score += weights["has_relationship_intent"]
        return min(score, 1.0)

    @property
    def trust_score(self) -> float:
        """Estimate trust/credibility level (0-1)."""
        score = 0.0
        if self.demographics.verification_status == VerificationStatus.VERIFIED:
            score += 0.35
        if self.demographics.linked_instagram:
            score += 0.20
        if self.demographics.linked_spotify:
            score += 0.10
        if self.photos.total_count >= 3:
            score += 0.15
        if self.bio.has_bio and not self.bio.contains_spam_patterns:
            score += 0.10
        if not self.bio.contains_social_handles:
            score += 0.10
        return min(score, 1.0)
