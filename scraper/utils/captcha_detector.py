"""CAPTCHA detection for web scraping."""

import re
from loguru import logger

CAPTCHA_INDICATORS: list[str] = [
    "captcha",
    "recaptcha",
    "hcaptcha",
    "cf-challenge",
    "challenge-form",
    "challenge-running",
    "g-recaptcha",
    "h-captcha",
    "cf-turnstile",
    "verify you are human",
    "please verify",
    "bot detection",
    "access denied",
    "rate limit exceeded",
]


class CaptchaDetector:
    """Detects CAPTCHA challenges in page content."""

    def __init__(self) -> None:
        self._pattern = re.compile(
            "|".join(re.escape(ind) for ind in CAPTCHA_INDICATORS),
            re.IGNORECASE,
        )

    def detect(self, page_content: str) -> bool:
        """Check if page content contains CAPTCHA indicators.

        Args:
            page_content: HTML content of the page.

        Returns:
            True if CAPTCHA is detected.
        """
        if self._pattern.search(page_content):
            logger.warning("CAPTCHA detected in page content!")
            return True
        return False

    def detect_by_status(self, status_code: int) -> bool:
        """Check if HTTP status code suggests a block/CAPTCHA.

        Args:
            status_code: HTTP response status code.

        Returns:
            True if status suggests blocking.
        """
        if status_code in (403, 429, 503):
            logger.warning(f"Suspicious HTTP status code: {status_code}")
            return True
        return False
