# Vehicle Market Analyzer

Full-stack application for scraping, analyzing, and visualizing vehicle listings from KSL Cars.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Scraper** | Python 3.11+, Playwright, BeautifulSoup4, httpx |
| **Backend** | FastAPI, SQLAlchemy 2.0, Alembic, Celery |
| **Database** | PostgreSQL 16, Redis 7 |
| **Frontend** | React 18, TypeScript, Vite, TailwindCSS, Recharts, Leaflet |
| **Infrastructure** | Docker Compose, Nginx, Flower, Adminer |

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Make (optional, for convenience commands)

### Setup

```bash
# 1. Clone and configure
cp .env.example .env
# Edit .env with your settings

# 2. Start all services
make start
# or: docker compose up -d

# 3. Run database migrations
make migrate

# 4. (Optional) Seed sample data
make seed
```

### Access Points

| Service | URL |
|---------|-----|
| Frontend Dashboard | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |
| API Docs (ReDoc) | http://localhost:8000/redoc |
| Adminer (DB GUI) | http://localhost:8080 |
| Flower (Task Monitor) | http://localhost:5555 |

## Makefile Commands

```bash
make start          # Start all services
make stop           # Stop all services
make build          # Build Docker images
make logs           # Tail service logs
make scrape         # Run scraper manually
make migrate        # Run database migrations
make makemigrations # Generate new migration
make seed           # Seed sample data
make test           # Run backend tests
make shell          # Python shell in backend
make db             # PostgreSQL shell
make clean          # Stop and remove volumes
make restart        # Restart all services
```

## Project Structure

```
VehicleMarketAnalyzer/
├── backend/          # FastAPI application
│   ├── app/
│   │   ├── api/      # Route handlers
│   │   ├── core/     # Config, DB, Redis
│   │   ├── models/   # SQLAlchemy models
│   │   ├── schemas/  # Pydantic schemas
│   │   ├── services/ # Business logic
│   │   └── tasks/    # Celery tasks
│   ├── alembic/      # DB migrations
│   └── tests/
├── scraper/          # Web scraping module
│   ├── core/         # Browser, parser, pipeline
│   ├── spiders/      # Site-specific spiders
│   └── utils/        # Rate limiter, UA rotation
├── frontend/         # React dashboard
│   └── src/
│       ├── components/ # UI, charts, dashboard
│       ├── hooks/      # React Query hooks
│       ├── pages/      # Route pages
│       ├── services/   # API client
│       └── types/      # TypeScript types
├── database/         # SQL scripts & seeds
├── docker/           # Service configs
└── docker-compose.yml
```

## API Endpoints

### Vehicles
- `GET /api/v1/vehicles` - Paginated list with filters
- `GET /api/v1/vehicles/{id}` - Vehicle detail
- `GET /api/v1/vehicles/stats` - Market statistics
- `GET /api/v1/vehicles/search?q=` - Full-text search

### Analytics
- `GET /api/v1/analytics/price` - Price analysis by make/model/year
- `GET /api/v1/analytics/market` - Market trends
- `GET /api/v1/analytics/heatmap` - Geographic distribution

### Scraper
- `POST /api/v1/scraper/run` - Start scraping session
- `GET /api/v1/scraper/status` - Current scraping status
- `WS /api/v1/ws/scraper` - Real-time progress via WebSocket

## Running the Scraper

```bash
# Via API
curl -X POST http://localhost:8000/api/v1/scraper/run

# Via CLI
make scrape

# CLI with options
docker compose exec backend python -m scraper.run --mode full --max-pages 10
```

## Development

```bash
# Backend (local)
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend (local)
cd frontend
npm install
npm run dev
```

## License

For personal/educational/research use only. Respect KSL Cars Terms of Service.
