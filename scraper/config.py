"""Scraper configuration module."""

import os
from dataclasses import dataclass, field
from pathlib import Path

from scraper.utils.user_agents import USER_AGENTS


@dataclass
class ScraperConfig:
    """Configuration for the KSL Cars scraper."""

    base_url: str = "https://cars.ksl.com"
    delay_min: float = float(os.getenv("SCRAPER_DELAY_MIN", "3"))
    delay_max: float = float(os.getenv("SCRAPER_DELAY_MAX", "6"))
    max_pages: int = int(os.getenv("SCRAPER_MAX_PAGES", "0"))
    max_retries: int = 3
    request_timeout: int = 30
    checkpoint_file: Path = Path("scraper/checkpoints/ksl_checkpoint.json")
    user_agents: list[str] = field(default_factory=lambda: list(USER_AGENTS))
    search_url: str = "https://cars.ksl.com/search/index"
    detail_url_prefix: str = "https://cars.ksl.com/listing"
    page_size: int = 24

    def __post_init__(self) -> None:
        """Ensure checkpoint directory exists."""
        self.checkpoint_file.parent.mkdir(parents=True, exist_ok=True)
        if self.max_pages == 0:
            self.max_pages = 999999  # effectively unlimited
