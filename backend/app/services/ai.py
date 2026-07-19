from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Optional

import httpx

from app.config import get_settings
from app.schemas import ReportAnalysis, ScoreResponse
from app.services.parser import detect_platform, extract_username


@dataclass
class CreatorDraft:
    username: str
    platform: str
    bio: str
    followers: int
    engagement: float
    category: str
    location: Optional[str]
    website: Optional[str]


class CreatorIntelligenceService:
    def __init__(self) -> None:
        self.settings = get_settings()

    async def analyze(self, creator_url: str) -> tuple[CreatorDraft, ReportAnalysis]:
        creator = self._draft_creator(creator_url)
        if self.settings.openai_api_key:
            return creator, await self._analyze_with_openai(creator_url, creator)
        return creator, self._fallback_analysis(creator)

    def _draft_creator(self, creator_url: str) -> CreatorDraft:
        platform = detect_platform(creator_url)
        username = extract_username(creator_url)
        readable_name = username.replace("_", " ").replace(".", " ").title()
        category = self._infer_category(username)
        base_followers = 185_000 + (sum(ord(char) for char in username) % 420_000)
        engagement = round(2.4 + (len(username) % 7) * 0.42, 2)
        return CreatorDraft(
            username=username,
            platform=platform,
            bio=f"{readable_name} creates {category.lower()} content with a clear point of view and repeatable audience hooks.",
            followers=base_followers,
            engagement=engagement,
            category=category,
            location=None,
            website=creator_url if platform == "website" else None,
        )

    async def _analyze_with_openai(self, creator_url: str, creator: CreatorDraft) -> ReportAnalysis:
        prompt = self._prompt(creator_url, creator)
        async with httpx.AsyncClient(timeout=45) as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {self.settings.openai_api_key}"},
                json={
                    "model": self.settings.openai_model,
                    "messages": [
                        {"role": "system", "content": "You produce strict JSON creator intelligence reports."},
                        {"role": "user", "content": prompt},
                    ],
                    "response_format": {"type": "json_object"},
                    "temperature": 0.35,
                },
            )
            response.raise_for_status()
        payload = response.json()["choices"][0]["message"]["content"]
        return ReportAnalysis.model_validate(json.loads(payload))

    def _fallback_analysis(self, creator: CreatorDraft) -> ReportAnalysis:
        brand_score = self._clamp(72 + len(creator.username) % 13)
        growth_score = self._clamp(68 + int(creator.engagement * 3))
        consistency_score = self._clamp(70 + len(creator.category) % 16)
        business_score = self._clamp(64 + creator.followers // 45_000)
        ip_score = self._clamp(60 + (brand_score + business_score) // 12)
        overall = round((brand_score + growth_score + consistency_score + business_score + ip_score) / 5)
        score = ScoreResponse(
            brand_score=brand_score,
            growth_score=growth_score,
            business_score=business_score,
            consistency_score=consistency_score,
            ip_score=ip_score,
            overall_score=overall,
        )
        cpm = 18 if creator.platform == "youtube" else 12
        post_low = max(1500, int(creator.followers * 0.018))
        post_high = int(post_low * 2.4)
        return ReportAnalysis(
            creator_summary=(
                f"{creator.username} is a {creator.platform} creator positioned around {creator.category.lower()}. "
                "The profile suggests a creator with enough audience scale to test sponsorship, owned audience, "
                "and repeatable IP concepts."
            ),
            audience_analysis=(
                f"Estimated audience is approximately {creator.followers:,} followers with about "
                f"{creator.engagement}% engagement. Community quality appears strongest for practical, identity-driven, "
                "and taste-led content formats."
            ),
            brand_analysis=(
                f"The creator maps most strongly to {creator.category}, lifestyle, education, and premium consumer "
                "partnerships. The brand should be evaluated for consistency of voice before major long-term deals."
            ),
            sponsorship_estimate={
                "estimated_cpm": f"${cpm}-${cpm + 14}",
                "sponsored_post": f"${post_low:,}-${post_high:,}",
                "youtube_integration": f"${post_high:,}-${post_high * 3:,}",
                "podcast": f"${max(750, post_low // 2):,}-${post_low:,}",
                "appearance": f"${max(2500, post_low):,}-${post_high * 2:,}",
                "newsletter": f"${max(600, post_low // 3):,}-${post_low:,}",
            },
            opportunity_score=overall,
            score_breakdown=score,
            long_form_ip_score={
                "podcast": self._clamp(ip_score + 2),
                "tv": self._clamp(ip_score - 4),
                "film": self._clamp(ip_score - 8),
                "books": self._clamp(ip_score + 4),
                "courses": self._clamp(business_score + 8),
                "products": self._clamp(brand_score + 3),
                "brands": self._clamp(brand_score + 6),
                "community": self._clamp(growth_score + 4),
            },
            monetization_recommendations=[
                "Package a three-tier sponsorship menu with platform-specific deliverables.",
                "Launch a lightweight newsletter to capture owned audience demand.",
                "Test a recurring YouTube or podcast format before investing in a full production slate.",
                "Develop one digital product or course tied to the creator's strongest repeatable expertise.",
                "Create a brand collaboration target list across lifestyle, consumer tech, and premium services.",
            ],
            outreach_strategy={
                "conversation_starter": (
                    f"Your {creator.category.lower()} positioning looks like it could translate beyond short-form. "
                    "Are you exploring owned audience or longer-form formats this year?"
                ),
                "partnership_ideas": [
                    "Sponsored recurring content series",
                    "Newsletter launch partner",
                    "Live workshop or community pilot",
                ],
                "collaboration_suggestions": [
                    "Pair with an adjacent expert creator for authority transfer.",
                    "Use a brand-funded pilot as proof for larger IP development.",
                ],
            },
            assumptions=[
                "No private platform analytics were used.",
                "Follower and engagement estimates are directional for MVP demonstration.",
                "A production deployment should enrich this with verified social and audience data.",
            ],
        )

    def _prompt(self, creator_url: str, creator: CreatorDraft) -> str:
        return f"""
Analyze this creator for Project Signal Version 1.

Creator URL: {creator_url}
Detected platform: {creator.platform}
Detected username: {creator.username}
Estimated followers: {creator.followers}
Estimated engagement: {creator.engagement}

Return strict JSON matching:
creator_summary string
audience_analysis string
brand_analysis string
sponsorship_estimate object with estimated_cpm, sponsored_post, youtube_integration, podcast, appearance, newsletter
opportunity_score integer 0-100
score_breakdown object with brand_score, growth_score, business_score, consistency_score, ip_score, overall_score
long_form_ip_score object with podcast, tv, film, books, courses, products, brands, community
monetization_recommendations array of strings
outreach_strategy object with conversation_starter, partnership_ideas array, collaboration_suggestions array
assumptions array of strings
""".strip()

    def _infer_category(self, username: str) -> str:
        lowered = username.lower()
        if any(token in lowered for token in ["fit", "run", "wellness", "health"]):
            return "Fitness"
        if any(token in lowered for token in ["style", "fashion", "beauty", "wear"]):
            return "Fashion"
        if any(token in lowered for token in ["game", "play", "stream"]):
            return "Gaming"
        if any(token in lowered for token in ["cook", "food", "chef"]):
            return "Food"
        if any(token in lowered for token in ["teach", "learn", "school", "money"]):
            return "Education"
        return "Lifestyle"

    def _clamp(self, value: int) -> int:
        return max(0, min(100, value))
