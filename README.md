</p>

<p align="center">
  <img src="assets/spatialestate-hero.png" alt="SpatialEstate" width="100%">
</p>

<p align="center">

### INTELLIGENT REAL ESTATE SEARCH THROUGH SPATIAL INDEXING

*Explore. Index. Compare. Discover.*

</p>

<p align="center">

[![Live Demo](https://img.shields.io/badge/LIVE-DEMO-2563EB?style=for-the-badge&logo=vercel&logoColor=white)](https://spatial-estate-nine.vercel.app/)
[![GitHub](https://img.shields.io/badge/GITHUB-REPOSITORY-181717?style=for-the-badge&logo=github)](https://github.com/Sowmya07484/spatialestate)
[![Issues](https://img.shields.io/badge/REPORT-ISSUE-red?style=for-the-badge&logo=github)](https://github.com/Sowmya07484/spatialestate/issues)

</p>

<p align="center">

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-092E20?style=flat-square&logo=django)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=flat-square&logo=leaflet)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)

</p>

---

## 01 / PROJECT OVERVIEW

**SpatialEstate** is a geospatial real-estate discovery and algorithm benchmarking platform built around a practical research question: how do different data structures support range queries over property data?

It implements three search approaches:

- **Linear Search** — sequential baseline.
- **Priority Search Tree (PST)** — three-sided range searching over longitude and minimum price.
- **R-tree** — two-dimensional geographic range searching over longitude and latitude.

The platform brings together property exploration, interactive maps, spatial queries, and live algorithm measurements.

## 02 / THE PROBLEM

Property discovery often combines multiple constraints: where a property is located and whether its price falls within a desired range. A sequential scan is straightforward, but its cost grows with the number of records.

SpatialEstate explores how indexing strategies can support these queries and makes their trade-offs inspectable through a working application.

## 03 / APPLICATION PREVIEW

### Dashboard

Explore property statistics, listing distribution, and geographic coverage.

![SpatialEstate Dashboard](screenshots/dashboard.png)

### Spatial Property Search

Run range queries and inspect matching properties on an interactive map.

![Spatial Search](screenshots/spatial-search.png)

### Algorithm Benchmarking

Compare execution measurements, index construction time, and search work returned by the API.

![Algorithm Benchmark](screenshots/benchmark.png)

### Property Explorer

Browse, filter, and sort individual property records.

![Property Explorer](screenshots/property-explorer.png)

## 04 / CORE FEATURES

| Feature | Description |
|---|---|
| Dashboard | Property statistics and dataset overview |
| Property Explorer | Search, filter, sort, and browse listings |
| Spatial Search | Run geographic and price-based queries |
| Algorithm Selection | Choose Linear Search, PST, or R-tree |
| Benchmarking | Inspect execution, construction, and work metrics |
| Interactive Maps | Visualize geocoded properties and query results |
| REST API | Access property records and algorithmic search through Django REST Framework |

## 05 / ALGORITHM ENGINE

### A. Linear Search

Scans the property records and checks each record against the longitude interval and minimum-price condition. It serves as the sequential baseline and does not require index construction.

### B. Priority Search Tree

The primary research component. A Priority Search Tree combines search-tree ordering on one dimension with heap-style priority ordering on another.

SpatialEstate uses the PST for a three-sided query:

```text
longitude_min <= longitude <= longitude_max
price >= minimum_price
```

For a balanced PST supporting the classical three-sided reporting problem, the theoretical query complexity is **O(log n + k)**, where:

- `n` is the number of indexed records.
- `k` is the number of reported results.

Actual performance depends on the implementation, dataset, and workload.

### C. R-tree

An R-tree organizes spatial objects using bounding regions. SpatialEstate uses it for two-dimensional geographic range queries over longitude and latitude.

### Workload distinction

| Algorithm | Query dimensions | Role |
|---|---|---|
| Linear Search | Longitude + minimum price | Sequential baseline |
| Priority Search Tree | Longitude + minimum price | Three-sided range query |
| R-tree | Longitude + latitude | Geographic rectangle query |

These are different query workloads. Their result counts and timings should not be interpreted as a direct like-for-like performance comparison.

## 06 / LIVE BENCHMARKING

The Algorithm Benchmark page sends requests to the deployed API and displays the measurements returned for the selected workload.

It reports:

- **Execution time** — time spent in the algorithm search operation.
- **Index construction time** — build time returned for indexed algorithms.
- **Work performed** — records examined or PST nodes visited.
- **Result count** — number of records returned by the query.

Each algorithm is measured through repeated benchmark runs, with the median execution time used to reduce the influence of unusually fast or slow individual requests. The benchmark requests are executed sequentially to avoid overlapping measurements. Measurements can still vary with server load and request conditions.

**Important methodology note:** Linear Search and PST use longitude plus a minimum-price predicate. R-tree uses a longitude–latitude rectangle. Because the predicates differ, the benchmark is useful for inspecting each implementation but does not establish a controlled head-to-head speed ranking. Index construction and query execution are reported separately; database retrieval and API serialization are outside the algorithm execution measurement. The reported median describes the measured algorithm workload, not end-to-end user-perceived API latency.

## 07 / DATASET

The application works with a Hyderabad real-estate dataset served by the Django properties API.

The dataset currently contains approximately **3,663 property records**, with approximately **3,362 records containing coordinate pairs**. The live Dataset page reports the values observed from the API response.

**Geographic precision:** Coordinates are locality-level approximations, not verified property-level locations. Records without complete coordinates are excluded from geographic queries.

## 08 / SYSTEM ARCHITECTURE

The React frontend communicates with the Django REST API. The backend retrieves property data and executes the selected search implementation.

```text
             REACT + VITE
                  |
               REST API
                  |
            DJANGO BACKEND
                  |
             SEARCH ENGINE
                  |
       +----------+----------+
       |          |          |
     LINEAR      PST       R-TREE
     SEARCH     INDEX      INDEX
       |          |          |
       +----------+----------+
                  |
             PROPERTY DATA
                  |
            SEARCH RESULTS
                  |
           DASHBOARD + MAP
```

## 09 / TECHNOLOGY STACK

| Layer | Technologies |
|---|---|
| Frontend | React, Vite |
| Mapping | Leaflet, React Leaflet |
| Visualization | Recharts |
| Backend | Python, Django |
| API | Django REST Framework |
| Data processing | Pandas, NumPy |
| Spatial indexing | Priority Search Tree, R-tree |
| Database | SQLite for local development; database URL configuration supports PostgreSQL deployments |

## 10 / API REFERENCE

**Local base URL**

```text
http://127.0.0.1:8000/api
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/properties/` | Retrieve property records |
| GET | `/properties/search/` | Execute an algorithmic spatial query |

### Priority Search Tree example

```http
GET /api/properties/search/?algorithm=pst&longitude_min=78.3&longitude_max=78.6&min_price=5000000
```

### R-tree example

```http
GET /api/properties/search/?algorithm=rtree&longitude_min=78.3&longitude_max=78.6&latitude_min=17.3&latitude_max=17.5&min_price=0
```

The API currently expects the `min_price` parameter for each algorithm; R-tree does not use it as a geographic predicate.

## 11 / BACKEND VALIDATION & TESTING

The backend includes request validation for spatial-search inputs so invalid query parameters can be handled before the search algorithms run. The property import workflow also includes duplicate-import protection.

The backend test suite covers the property API and spatial-search behaviour. During the improvement work, the following checks were run successfully:

- Django system check: `python manage.py check`
- Backend tests: `python manage.py test properties` — 14 tests passed.

These are recorded test results from the development environment; deployment behaviour and performance may differ by environment.

## 12 / LOCAL SETUP

### Prerequisites

- Python 3.12+
- Node.js and npm
- Git

### Step 1 — Clone the repository

```bash
git clone https://github.com/Sowmya07484/spatialestate.git
cd spatialestate
```

### Step 2 — Backend setup

```bash
cd backend
python3.12 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Backend: `http://127.0.0.1:8000/`

### Step 3 — Frontend setup

Open another terminal in the project root:

```bash
npm install
npm run dev
```

Frontend: `http://localhost:5173/`

Configure the frontend API base URL using the environment variable documented in `.env.example`. Migrations create the database schema; the property dataset must also be imported to reproduce the populated application.

## 12 / LIMITATIONS & FUTURE WORK

- Improve geographic coordinate precision.
- Evaluate all algorithms with equivalent query predicates.
- Benchmark larger datasets and repeated query workloads.
- Measure memory usage and index reuse across requests.
- Expand supported spatial query types.

---

<p align="center">
  Built as a research-oriented exploration of spatial data structures and property discovery.
</p>
