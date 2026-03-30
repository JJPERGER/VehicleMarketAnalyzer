"""Browser management using Playwright with stealth settings."""

import random
from types import TracebackType
from typing import Self

from loguru import logger
from playwright.async_api import Browser, BrowserContext, Page, Playwright, async_playwright

from scraper.utils.user_agents import get_random_ua


class BrowserManager:
    """Manages Playwright browser instances with stealth configuration."""

    def __init__(self, headless: bool = True) -> None:
        self._headless: bool = headless
        self._playwright: Playwright | None = None
        self._browser: Browser | None = None
        self._context: BrowserContext | None = None

    async def __aenter__(self) -> Self:
        """Start the browser on context entry."""
        self._playwright = await async_playwright().start()
        self._browser = await self._playwright.chromium.launch(
            headless=self._headless,
            args=[
                "--disable-blink-features=AutomationControlled",
                "--disable-dev-shm-usage",
                "--no-sandbox",
                "--disable-setuid-sandbox",
                "--disable-infobars",
                "--window-size=1920,1080",
            ],
        )
        logger.info("Browser launched successfully")
        return self

    async def __aexit__(
        self,
        exc_type: type[BaseException] | None,
        exc_val: BaseException | None,
        exc_tb: TracebackType | None,
    ) -> None:
        """Close the browser on context exit."""
        await self.close()

    async def new_page(self) -> Page:
        """Create a new page with random user agent and stealth settings."""
        user_agent: str = get_random_ua()
        viewport_width: int = random.choice([1920, 1366, 1536, 1440, 1280])
        viewport_height: int = random.choice([1080, 768, 864, 900, 720])

        self._context = await self._browser.new_context(  # type: ignore[union-attr]
            user_agent=user_agent,
            viewport={"width": viewport_width, "height": viewport_height},
            locale="en-US",
            timezone_id="America/Denver",
            geolocation={"latitude": 40.7608, "longitude": -111.8910},
            permissions=["geolocation"],
            java_script_enabled=True,
            color_scheme="light",
        )

        page: Page = await self._context.new_page()

        # Stealth: override navigator properties to avoid detection
        await page.add_init_script("""
            Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
            Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en'] });
            Object.defineProperty(navigator, 'plugins', {
                get: () => [1, 2, 3, 4, 5],
            });
            window.chrome = { runtime: {} };
            Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 0 });
        """)

        logger.debug(f"New page created with UA: {user_agent[:60]}...")
        return page

    async def close(self) -> None:
        """Close browser and playwright instances."""
        if self._context:
            await self._context.close()
            self._context = None
        if self._browser:
            await self._browser.close()
            self._browser = None
        if self._playwright:
            await self._playwright.stop()
            self._playwright = None
        logger.info("Browser closed")
