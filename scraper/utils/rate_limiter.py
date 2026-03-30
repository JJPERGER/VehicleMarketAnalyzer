"""Rate limiter with random delays for ethical scraping."""

import asyncio
import random
import time
from loguru import logger


class RateLimiter:
    """Async rate limiter with configurable random delay between requests."""

    def __init__(self, min_delay: float = 3.0, max_delay: float = 6.0) -> None:
        self.min_delay = min_delay
        self.max_delay = max_delay
        self._last_request_time: float = 0.0

    async def wait(self) -> None:
        """Wait for a random delay since the last request."""
        now = time.monotonic()
        elapsed = now - self._last_request_time

        delay = random.uniform(self.min_delay, self.max_delay)
        remaining = delay - elapsed

        if remaining > 0:
            logger.debug(f"Rate limiter: waiting {remaining:.1f}s")
            await asyncio.sleep(remaining)

        self._last_request_time = time.monotonic()

    async def wait_with_backoff(self, attempt: int) -> None:
        """Wait with exponential backoff for retries."""
        backoff = min(2 ** attempt + random.uniform(0, 1), 60.0)
        logger.info(f"Backoff attempt {attempt}: waiting {backoff:.1f}s")
        await asyncio.sleep(backoff)
