"""HTML parsing for KSL Cars listings."""

import re
from typing import Any

from bs4 import BeautifulSoup, Tag
from loguru import logger


class KSLParser:
    """Parses KSL Cars listing pages and detail pages."""

    @staticmethod
    def _clean_text(text: str | None) -> str | None:
        """Strip and normalize whitespace from text."""
        if text is None:
            return None
        cleaned: str = re.sub(r"\s+", " ", text.strip())
        return cleaned if cleaned else None

    @staticmethod
    def _parse_price(price_text: str | None) -> float | None:
        """Extract numeric price from text like '$25,999'."""
        if not price_text:
            return None
        digits: str = re.sub(r"[^\d.]", "", price_text)
        if not digits:
            return None
        try:
            return float(digits)
        except ValueError:
            return None

    @staticmethod
    def _parse_mileage(mileage_text: str | None) -> int | None:
        """Extract numeric mileage from text like '45,230 miles'."""
        if not mileage_text:
            return None
        digits: str = re.sub(r"[^\d]", "", mileage_text)
        if not digits:
            return None
        try:
            return int(digits)
        except ValueError:
            return None

    def parse_listing_page(self, html: str) -> list[dict[str, Any]]:
        """
        Parse a KSL Cars search results page.

        Args:
            html: Raw HTML of the search results page.

        Returns:
            List of vehicle dictionaries with basic info.
        """
        soup: BeautifulSoup = BeautifulSoup(html, "lxml")
        listings: list[dict[str, Any]] = []

        # KSL Cars uses listing cards in search results
        cards: list[Tag] = soup.select("div.listing-item, div[class*='listing-card'], article.listing")

        if not cards:
            # Fallback: try data-listing-id attribute
            cards = soup.find_all(attrs={"data-listing-id": True})

        for card in cards:
            try:
                listing: dict[str, Any] = self._parse_listing_card(card)
                if listing.get("external_id"):
                    listings.append(listing)
            except Exception as e:
                logger.warning(f"Failed to parse listing card: {e}")
                continue

        logger.info(f"Parsed {len(listings)} listings from page")
        return listings

    def _parse_listing_card(self, card: Tag) -> dict[str, Any]:
        """Parse a single listing card from the search results."""
        external_id: str | None = (
            card.get("data-listing-id")
            or card.get("id", "").replace("listing-", "")
            or None
        )

        # Title/link
        title_el: Tag | None = card.select_one("a.listing-title, h2 a, a[class*='title']")
        title: str | None = self._clean_text(title_el.get_text() if title_el else None)
        url: str | None = title_el.get("href") if title_el else None
        if url and not url.startswith("http"):
            url = f"https://cars.ksl.com{url}"

        # Price
        price_el: Tag | None = card.select_one("span.listing-price, span[class*='price'], .price")
        price: float | None = self._parse_price(
            price_el.get_text() if price_el else None
        )

        # Mileage
        mileage_el: Tag | None = card.select_one("span.listing-mileage, span[class*='mileage'], .mileage")
        mileage: int | None = self._parse_mileage(
            mileage_el.get_text() if mileage_el else None
        )

        # Location
        location_el: Tag | None = card.select_one("span.listing-location, span[class*='location'], .location")
        location: str | None = self._clean_text(location_el.get_text() if location_el else None)

        # Image
        img_el: Tag | None = card.select_one("img")
        image_url: str | None = (
            img_el.get("src") or img_el.get("data-src") if img_el else None
        )

        # Parse make/model/year from title
        make: str | None = None
        model: str | None = None
        year: int | None = None
        if title:
            year_match = re.match(r"(\d{4})\s+(.+)", title)
            if year_match:
                year = int(year_match.group(1))
                rest: str = year_match.group(2)
                parts: list[str] = rest.split(maxsplit=1)
                if len(parts) >= 2:
                    make = parts[0]
                    model = parts[1]
                elif parts:
                    make = parts[0]

        city: str | None = None
        state: str | None = None
        if location:
            loc_parts: list[str] = [p.strip() for p in location.split(",")]
            if len(loc_parts) >= 2:
                city = loc_parts[0]
                state = loc_parts[1]
            elif loc_parts:
                city = loc_parts[0]

        return {
            "external_id": str(external_id) if external_id else None,
            "url": url,
            "title": title,
            "make": make,
            "model": model,
            "year": year,
            "price": price,
            "mileage": mileage,
            "city": city,
            "state": state,
            "image_url": image_url,
        }

    def parse_vehicle_detail(self, html: str) -> dict[str, Any]:
        """
        Parse a KSL Cars vehicle detail page.

        Args:
            html: Raw HTML of the vehicle detail page.

        Returns:
            Dictionary with full vehicle details.
        """
        soup: BeautifulSoup = BeautifulSoup(html, "lxml")
        detail: dict[str, Any] = {}

        # Title
        title_el: Tag | None = soup.select_one("h1, h1.listing-title, [class*='vehicle-title']")
        title: str | None = self._clean_text(title_el.get_text() if title_el else None)
        detail["title"] = title

        if title:
            year_match = re.match(r"(\d{4})\s+(.+)", title)
            if year_match:
                detail["year"] = int(year_match.group(1))
                rest: str = year_match.group(2)
                parts: list[str] = rest.split(maxsplit=1)
                if len(parts) >= 2:
                    detail["make"] = parts[0]
                    detail["model"] = parts[1]
                elif parts:
                    detail["make"] = parts[0]

        # Price
        price_el: Tag | None = soup.select_one(
            "span.price, [class*='price-amount'], h2[class*='price'], .vehicle-price"
        )
        detail["price"] = self._parse_price(
            price_el.get_text() if price_el else None
        )

        # Vehicle attributes from detail table/list
        attr_map: dict[str, str] = {
            "mileage": "mileage",
            "miles": "mileage",
            "transmission": "transmission",
            "drivetrain": "drivetrain",
            "drive type": "drivetrain",
            "engine": "engine",
            "engine type": "engine",
            "cylinders": "cylinders",
            "body type": "body_type",
            "body style": "body_type",
            "exterior color": "ext_color",
            "exterior": "ext_color",
            "interior color": "int_color",
            "interior": "int_color",
            "vin": "vin",
            "doors": "doors",
            "trim": "trim",
            "condition": "condition",
            "title type": "title_type",
            "title": "title_type",
            "fuel type": "fuel_type",
        }

        # Parse attribute rows: look for key-value pairs in tables or definition lists
        rows: list[Tag] = soup.select(
            "div[class*='detail'] div[class*='row'], "
            "table.details tr, "
            "dl dt, "
            "li[class*='detail'], "
            "div[class*='attribute'], "
            "div[class*='spec']"
        )

        for row in rows:
            label_el: Tag | None = row.select_one(
                "span[class*='label'], td:first-child, dt, .attr-label, .spec-label"
            )
            value_el: Tag | None = row.select_one(
                "span[class*='value'], td:last-child, dd, .attr-value, .spec-value"
            )

            if not label_el or not value_el:
                text: str = row.get_text(separator=":").strip()
                if ":" in text:
                    parts_kv: list[str] = text.split(":", 1)
                    label_text: str = parts_kv[0].strip().lower()
                    value_text: str = parts_kv[1].strip()
                else:
                    continue
            else:
                label_text = label_el.get_text().strip().lower()
                value_text = value_el.get_text().strip()

            field_name: str | None = attr_map.get(label_text)
            if field_name:
                if field_name == "mileage":
                    detail[field_name] = self._parse_mileage(value_text)
                elif field_name in ("cylinders", "doors"):
                    digits: str = re.sub(r"[^\d]", "", value_text)
                    detail[field_name] = int(digits) if digits else None
                else:
                    detail[field_name] = value_text

        # Description
        desc_el: Tag | None = soup.select_one(
            "div[class*='description'], p[class*='description'], .seller-notes, .vehicle-description"
        )
        detail["description"] = self._clean_text(desc_el.get_text() if desc_el else None)

        # Images
        images: list[str] = []
        img_els: list[Tag] = soup.select(
            "div[class*='gallery'] img, div[class*='photo'] img, "
            "div[class*='carousel'] img, img[class*='vehicle']"
        )
        for img in img_els:
            src: str | None = img.get("src") or img.get("data-src")
            if src and "placeholder" not in src.lower():
                if not src.startswith("http"):
                    src = f"https://cars.ksl.com{src}"
                images.append(src)
        detail["images"] = images

        # Seller info
        seller_el: Tag | None = soup.select_one(
            "div[class*='seller'], span[class*='dealer'], .seller-info"
        )
        if seller_el:
            seller_name_el: Tag | None = seller_el.select_one(
                "a, span[class*='name'], h3, h4"
            )
            detail["seller_name"] = self._clean_text(
                seller_name_el.get_text() if seller_name_el else None
            )
            phone_el: Tag | None = seller_el.select_one("a[href^='tel:'], span[class*='phone']")
            if phone_el:
                phone_text: str | None = phone_el.get("href", "").replace("tel:", "") or phone_el.get_text()
                detail["seller_phone"] = self._clean_text(phone_text)

        # Determine seller type
        page_text: str = soup.get_text().lower()
        if "dealer" in page_text or "dealership" in page_text:
            detail["seller_type"] = "dealer"
        else:
            detail["seller_type"] = "private"

        # Location
        loc_el: Tag | None = soup.select_one(
            "span[class*='location'], div[class*='location'], .listing-location"
        )
        if loc_el:
            loc_text: str | None = self._clean_text(loc_el.get_text())
            if loc_text:
                loc_parts: list[str] = [p.strip() for p in loc_text.split(",")]
                if len(loc_parts) >= 2:
                    detail["city"] = loc_parts[0]
                    # State might include zip
                    state_zip: list[str] = loc_parts[1].strip().split()
                    detail["state"] = state_zip[0] if state_zip else loc_parts[1]
                    if len(state_zip) > 1:
                        detail["zip_code"] = state_zip[-1]

        logger.info(f"Parsed detail page: {detail.get('title', 'Unknown')}")
        return detail
