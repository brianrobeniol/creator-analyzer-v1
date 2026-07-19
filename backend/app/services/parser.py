from __future__ import annotations

from urllib.parse import urlparse

from app.schemas import Platform


def detect_platform(raw_url: str) -> Platform:
    host = urlparse(raw_url).netloc.lower()
    if "instagram.com" in host:
        return "instagram"
    if "tiktok.com" in host:
        return "tiktok"
    if "youtube.com" in host or "youtu.be" in host:
        return "youtube"
    if host:
        return "website"
    return "unknown"


def extract_username(raw_url: str) -> str:
    parsed = urlparse(raw_url if "://" in raw_url else f"https://{raw_url}")
    path_parts = [part for part in parsed.path.split("/") if part]
    if not path_parts:
        return parsed.netloc.replace("www.", "") or "unknown_creator"
    candidate = path_parts[0]
    if candidate in {"@", "channel", "c", "user"} and len(path_parts) > 1:
        candidate = path_parts[1]
    return candidate.replace("@", "").strip() or "unknown_creator"
