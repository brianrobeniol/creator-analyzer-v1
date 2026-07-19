from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Literal, Optional, Union

from pydantic import BaseModel, EmailStr, Field, HttpUrl


Platform = Literal["instagram", "tiktok", "youtube", "website", "unknown"]


class CreateUserRequest(BaseModel):
    email: EmailStr
    name: str = Field(min_length=1, max_length=120)
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"


class UserResponse(BaseModel):
    id: str
    email: EmailStr
    name: str
    created_at: datetime

    model_config = {"from_attributes": True}


class AnalyzeRequest(BaseModel):
    creator_url: Union[HttpUrl, str]
    save: bool = True


class CreatorResponse(BaseModel):
    id: str
    username: str
    platform: Union[Platform, str]
    bio: Optional[str] = None
    followers: Optional[int] = None
    engagement: Optional[float] = None
    category: Optional[str] = None
    location: Optional[str] = None
    website: Optional[str] = None

    model_config = {"from_attributes": True}


class ScoreResponse(BaseModel):
    brand_score: int
    growth_score: int
    business_score: int
    consistency_score: int
    ip_score: int
    overall_score: int


class ReportAnalysis(BaseModel):
    creator_summary: str
    audience_analysis: str
    brand_analysis: str
    sponsorship_estimate: Dict[str, Union[str, int]]
    opportunity_score: int
    score_breakdown: ScoreResponse
    long_form_ip_score: Dict[str, int]
    monetization_recommendations: List[str]
    outreach_strategy: Dict[str, Any]
    assumptions: List[str]


class ReportResponse(BaseModel):
    id: str
    creator: CreatorResponse
    analysis: ReportAnalysis
    opportunity_score: int
    generated_at: datetime
    saved: bool = False


class SaveReportRequest(BaseModel):
    report_id: str
    notes: Optional[str] = None
    status: str = "saved"


class SavedProjectResponse(BaseModel):
    id: str
    status: str
    notes: Optional[str] = None
    report: ReportResponse
    created_at: datetime
