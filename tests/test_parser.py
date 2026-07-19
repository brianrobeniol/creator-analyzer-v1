from app.services.parser import detect_platform, extract_username


def test_detect_platforms() -> None:
    assert detect_platform("https://www.instagram.com/example") == "instagram"
    assert detect_platform("https://www.tiktok.com/@example") == "tiktok"
    assert detect_platform("https://youtube.com/@example") == "youtube"
    assert detect_platform("https://example.com") == "website"


def test_extract_username() -> None:
    assert extract_username("https://www.instagram.com/chisomude/") == "chisomude"
    assert extract_username("https://www.tiktok.com/@suite06") == "suite06"
    assert extract_username("https://youtube.com/@creator") == "creator"

