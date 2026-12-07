# SpatialEstate

### Spatial Indexing for Real Estate Search Using Priority Search Tree

A research-driven real estate search application that implements and compares three algorithms:

1. Priority Search Tree (PST) – Primary research algorithm
2. R-tree – Spatial indexing comparison
3. Linear Search – Baseline algorithm

## Key Features
- Geographical property search
- Price range filtering
- Interactive property map
- Algorithm performance comparison
- Research benchmarking and analytics

## Tech Stack
- Frontend: React + Vite
- Backend: Django + Django REST Framework
- Database: PostgreSQL
- Algorithms: Python
- Maps: Leaflet

## Run locally

Start the Django API from `backend/` with the project's virtual environment:

```bash
./venv/bin/python manage.py runserver 127.0.0.1:8000
```

In a second terminal, run the React + Vite frontend from the repository root:

```bash
npm install
npm run dev
```

The frontend reads `VITE_API_BASE_URL` from the environment and defaults to
`http://127.0.0.1:8000/api`. Copy `.env.example` to `.env.local` to override it.

## API coverage notes

The frontend uses `GET /api/properties/` and `GET /api/properties/search/`.
The property API currently exposes city and address rather than a locality
field, and it has no building-status field. The UI reports those breakdowns as
unavailable. Spatial search omits records without the coordinates needed by
the selected algorithm; the dataset view shows the live coordinate coverage.
The PST and linear endpoints query longitude plus a minimum price, while the
R-tree endpoint queries a longitude/latitude rectangle, so those workloads
should not be compared as equivalent benchmarks.
