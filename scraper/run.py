"""Entry point for the KSL Cars scraper."""

import argparse
import asyncio
import sys

from loguru import logger

from scraper.config import ScraperConfig
from scraper.spiders.ksl_cars import KSLCarsSpider


def setup_logging(level: str = "INFO") -> None:
    """Configure loguru logging."""
    logger.remove()
    logger.add(
        sys.stderr,
        level=level,
        format="<green>{time:YYYY-MM-DD HH:mm:ss}</green> | "
               "<level>{level: <8}</level> | "
               "<cyan>{name}</cyan>:<cyan>{function}</cyan>:<cyan>{line}</cyan> | "
               "<level>{message}</level>",
    )
    logger.add(
        "logs/scraper_{time:YYYY-MM-DD}.log",
        level="DEBUG",
        rotation="1 day",
        retention="30 days",
        compression="gz",
    )


def parse_args() -> argparse.Namespace:
    """Parse command line arguments."""
    parser = argparse.ArgumentParser(description="KSL Cars Vehicle Scraper")
    parser.add_argument(
        "--mode",
        choices=["full", "incremental"],
        default="incremental",
        help="Scraping mode (default: incremental)",
    )
    parser.add_argument(
        "--max-pages",
        type=int,
        default=0,
        help="Maximum pages to scrape (0 = unlimited)",
    )
    parser.add_argument(
        "--delay-min",
        type=float,
        default=3.0,
        help="Minimum delay between requests in seconds",
    )
    parser.add_argument(
        "--delay-max",
        type=float,
        default=6.0,
        help="Maximum delay between requests in seconds",
    )
    parser.add_argument(
        "--log-level",
        choices=["DEBUG", "INFO", "WARNING", "ERROR"],
        default="INFO",
        help="Logging level",
    )
    return parser.parse_args()


async def main() -> None:
    """Main async entry point."""
    args = parse_args()
    setup_logging(args.log_level)

    config = ScraperConfig(
        delay_min=args.delay_min,
        delay_max=args.delay_max,
        max_pages=args.max_pages,
    )

    spider = KSLCarsSpider(config=config)
    incremental = args.mode == "incremental"

    logger.info("=" * 60)
    logger.info("KSL Cars Scraper Starting")
    logger.info(f"Mode: {args.mode}")
    logger.info(f"Max pages: {args.max_pages or 'unlimited'}")
    logger.info(f"Delay: {args.delay_min}-{args.delay_max}s")
    logger.info("=" * 60)

    try:
        stats = await spider.run(incremental=incremental)
        logger.info("Scraping completed successfully!")
        logger.info(f"Results: {stats}")
    except KeyboardInterrupt:
        logger.warning("Scraping interrupted by user")
    except Exception as e:
        logger.error(f"Scraping failed: {e}")
        raise


if __name__ == "__main__":
    asyncio.run(main())
