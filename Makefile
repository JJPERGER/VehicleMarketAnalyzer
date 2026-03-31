.PHONY: start stop build logs scrape migrate makemigrations seed test test-frontend shell db clean restart lint format

# === Core ===
start:
	docker compose up -d

stop:
	docker compose down

build:
	docker compose build

logs:
	docker compose logs -f

restart: stop start

clean:
	docker compose down -v

# === Database ===
migrate:
	docker compose exec backend alembic upgrade head

makemigrations:
	docker compose exec backend alembic revision --autogenerate -m "$(msg)"

seed:
	docker compose exec backend python -m database.seeds.seed_vehicles

db:
	docker compose exec postgres psql -U vmuser vehicle_market

# === Scraping ===
scrape:
	docker compose exec backend python -m scraper.run

scrape-full:
	docker compose exec backend python -m scraper.run --mode full

# === Testing ===
test:
	docker compose exec backend pytest -v --tb=short

test-cov:
	docker compose exec backend pytest -v --cov=app --cov-report=term-missing

test-frontend:
	cd frontend && npm run build

# === Code Quality ===
lint:
	cd backend && python -m black --check . && python -m flake8 --max-line-length=100 --ignore=E203,W503 app/ ../scraper/
	cd frontend && npx tsc --noEmit

format:
	cd backend && python -m black . && python -m isort --profile black .

# === Utilities ===
shell:
	docker compose exec backend python

redis-cli:
	docker compose exec redis redis-cli
