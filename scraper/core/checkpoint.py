"""Checkpoint management for resumable scraping."""

import json
from pathlib import Path
from typing import Any

from loguru import logger


class CheckpointManager:
    """Saves and loads scraper progress to allow resumption after interruption."""

    def __init__(self, checkpoint_file: Path) -> None:
        self._file: Path = checkpoint_file
        self._file.parent.mkdir(parents=True, exist_ok=True)

    def save(self, page: int, last_id: str | None = None, metadata: dict[str, Any] | None = None) -> None:
        """
        Save the current scraping checkpoint.

        Args:
            page: The last successfully scraped page number.
            last_id: The external ID of the last scraped listing.
            metadata: Optional additional metadata to persist.
        """
        data: dict[str, Any] = {
            "page": page,
            "last_id": last_id,
            "metadata": metadata or {},
        }
        try:
            self._file.write_text(json.dumps(data, indent=2))
            logger.debug(f"Checkpoint saved: page={page}, last_id={last_id}")
        except OSError as e:
            logger.error(f"Failed to save checkpoint: {e}")

    def load(self) -> tuple[int, str | None]:
        """
        Load the last checkpoint.

        Returns:
            Tuple of (page_number, last_external_id). Defaults to (1, None)
            if no checkpoint exists.
        """
        if not self._file.exists():
            logger.info("No checkpoint found, starting from beginning")
            return 1, None

        try:
            data: dict[str, Any] = json.loads(self._file.read_text())
            page: int = data.get("page", 1)
            last_id: str | None = data.get("last_id")
            logger.info(f"Checkpoint loaded: page={page}, last_id={last_id}")
            return page, last_id
        except (json.JSONDecodeError, OSError) as e:
            logger.warning(f"Failed to load checkpoint: {e}. Starting from beginning.")
            return 1, None

    def clear(self) -> None:
        """Remove the checkpoint file."""
        try:
            if self._file.exists():
                self._file.unlink()
                logger.info("Checkpoint cleared")
        except OSError as e:
            logger.error(f"Failed to clear checkpoint: {e}")
