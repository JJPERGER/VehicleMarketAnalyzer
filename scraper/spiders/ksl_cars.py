"""KSL Cars spider - main scraping logic."""

import asyncio
import uuid
from datetime import datetime, timezone
from typing import Any

from loguru import logger

from scraper.config import ScraperConfig
from scraper.core.browser import BrowserManager
from scraper.core.parser import KSLParser
from scraper.core.pipeline import DataPipeline
from scraper.core.checkpoint import CheckpointManager
from scraper.utils.rate_limiter import RateLimiter
from scraper.utils.captcha_detector import CaptchaDetector


class KSLCarsSpider:
    """Spider for scraping vehicle listings from KSL Cars."""

    def __init__(self, config: ScraperConfig | None = None) -> None:
        self.config = config or ScraperConfig()
        self.parser = KSLParser()
        self.pipeline = DataPipeline()
        self.checkpoint = CheckpointManager(self.config.checkpoint_file)
        self.rate_limiter = RateLimiter(
            min_delay=self.config.delay_min,
            max_delay=self.config.delay_max,
        )
        self.captcha_detector = CaptchaDetector()
        self.session_id = str(uuid.uuid4())
        self.stats: dict[str, int] = {
            "pages_scraped": 0,
            "items_found": 0,
            "items_new": 0,
            "items_updated": 0,
            "errors": 0,
        }

    async def run(self, incremental: bool = True) -> dict[str, Any]:
        """Run the full scraping session.

        Args:
            incremental: If True, only scrape new/updated listings.

        Returns:
            Session statistics dictionary.
        """
        logger.info(f"Starting scraping session {self.session_id}")
        logger.info(f"Mode: {'incremental' if incremental else 'full'}")

        start_page = 1
        if incremental:
            checkpoint = self.checkpoint.load()
            if checkpoint:
                start_page = checkpoint.get("page", 1)
                logger.info(f"Resuming from page {start_page}")

        async with BrowserManager(headless=True) as browser:
            page = await browser.new_page()
            current_page = start_page

            while True:
                if 0 < self.config.max_pages <= (current_page - start_page):
                    logger.info(f"Reached max pages limit ({self.config.max_pages})")
                    break

                success = await self._scrape_page(page, current_page, incremental)

                if not success:
                    logger.warning(f"Failed to scrape page {current_page}, stopping")
                    break

                self.checkpoint.save(page=current_page, last_id=None)
                current_page += 1

        self.checkpoint.clear()
        logger.info(f"Session complete. Stats: {self.stats}")
        return self.stats

    async def _scrape_page(self, page: Any, page_num: int, incremental: bool) -> bool:
        """Scrape a single listing page.

        Args:
            page: Playwright page object.
            page_num: Page number to scrape.
            incremental: Whether to skip existing listings.

        Returns:
            True if page was scraped successfully.
        """
        url = f"{self.config.base_url}/search/index?page={page_num}"
        logger.info(f"Scraping page {page_num}: {url}")

        for attempt in range(self.config.max_retries):
            try:
                await self.rate_limiter.wait()
                await page.goto(url, wait_until="networkidle", timeout=30000)
                content = await page.content()

                if self.captcha_detector.detect(content):
                    logger.error("CAPTCHA detected! Pausing for 60 seconds...")
                    await asyncio.sleep(60)
                    continue

                listings = self.parser.parse_listing_page(content)

                if not listings:
                    logger.info(f"No listings found on page {page_num} - end of results")
                    return False

                for listing_data in listings:
                    try:
                        detail_url = listing_data.get("url", "")
                        if detail_url and not detail_url.startswith("http"):
                            detail_url = f"{self.config.base_url}{detail_url}"

                        if detail_url:
                            await self.rate_limiter.wait()
                            await page.goto(detail_url, wait_until="networkidle", timeout=30000)
                            detail_content = await page.content()
                            detail_data = self.parser.parse_vehicle_detail(detail_content)
                            listing_data.update(detail_data)

                        result = await self.pipeline.process_item(listing_data)
                        self.stats["items_found"] += 1
                        if result == "new":
                            self.stats["items_new"] += 1
                        elif result == "updated":
                            self.stats["items_updated"] += 1

                    except Exception as e:
                        logger.error(f"Error processing listing: {e}")
                        self.stats["errors"] += 1

                self.stats["pages_scraped"] += 1
                logger.info(
                    f"Page {page_num}: found {len(listings)} listings "
                    f"(total: {self.stats['items_found']})"
                )
                return True

            except Exception as e:
                logger.error(f"Attempt {attempt + 1} failed for page {page_num}: {e}")
                self.stats["errors"] += 1
                if attempt < self.config.max_retries - 1:
                    await self.rate_limiter.wait_with_backoff(attempt)

        return False

    async def scrape_detail(self, page: Any, url: str) -> dict[str, Any]:
        """Scrape a single vehicle detail page.

        Args:
            page: Playwright page object.
            url: URL of the vehicle detail page.

        Returns:
            Parsed vehicle data dictionary.
        """
        await self.rate_limiter.wait()
        await page.goto(url, wait_until="networkidle", timeout=30000)
        content = await page.content()
        return self.parser.parse_vehicle_detail(content)
