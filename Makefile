.PHONY: start stop build logs scrape migrate makemigrations seed test shell db clean restart

start:
	docker compose up -d

stop:
	docker compose down

build:
	docker compose build

logs:
	docker compose logs -f

scrape:
	docker compose exec backend python -m scraper.run

migrate:
	docker compose exec backend alembic upgrade head

makemigrations:
	docker compose exec backend alembic revision --autogenerate -m "$(msg)"

seed:
	docker compose exec backend python -m database.seeds.seed_vehicles

test:
	docker compose exec backend pytest -v

shell:
	docker compose exec backend python

db:
	docker compose exec postgres psql -U vmuser vehicle_market

clean:
	docker compose down -v

restart: stop start
