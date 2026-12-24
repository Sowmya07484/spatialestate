
</p>

<p align="center">
  <img src="assets/spatialestate-hero.png" alt="SpatialEstate" width="100%">
</p>

<p align="center">

### INTELLIGENT REAL ESTATE SEARCH THROUGH SPATIAL INDEXING

*Explore. Index. Compare. Discover.*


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
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)

</p>

---

## 01 / PROJECT OVERVIEW

**SpatialEstate** is a geospatial real-estate search and algorithm benchmarking platform that explores how spatial data structures can improve property discovery.

It implements and compares three search approaches:

- Linear Search
- Priority Search Tree (PST)
- R-tree

The primary research focus is applying Priority Search Trees to three-sided range queries involving geographic coordinates and property prices.

The application combines algorithmic searching, property data exploration, interactive maps, and performance benchmarking in one platform.

---

## 02 / THE PROBLEM

Traditional property discovery often relies on filtering records sequentially or using general-purpose geographic searches.

As datasets grow, selecting suitable search strategies becomes increasingly important.

SpatialEstate explores this problem through:

- Spatial indexing for geographic property searches.
- Price-based range queries.
- Comparison of indexed and sequential search approaches.
- Measurement of query execution and index construction costs.

## 03 / APPLICATION PREVIEW

### Dashboard

Explore property statistics and dataset coverage.

![SpatialEstate Dashboard](screenshots/dashboard.png)

### Spatial Property Search

Explore geographic property results using spatial search.

![Spatial Search](screenshots/spatial-search.png)

### Algorithm Benchmarking

Examine execution time, visited nodes, and index construction measurements.

![Algorithm Benchmark](screenshots/benchmark.png)

### Property Explorer

Browse individual property records.

![Property Explorer](screenshots/property-explorer.png)

---

## 04 / CORE FEATURES

| Feature | Description |
|---|---|
| Interactive Dashboard | Property statistics and dataset overview |
| Spatial Search | Geographic and price-based property filtering |
| Algorithm Selection | Linear Search, PST, and R-tree |
| Benchmarking | Execution time and search metrics |
| Interactive Maps | Geographic visualization of properties |
| Property Explorer | Individual property record exploration |
| REST API | Backend access through Django REST Framework |

---

## 05 / ALGORITHM ENGINE

SpatialEstate implements three search approaches to explore different indexing strategies.

### A. Linear Search

Sequentially examines property records and checks whether each record satisfies the longitude and minimum-price conditions.

**Purpose:** Establish a baseline for search performance.

### B. Priority Search Tree (PST)

The primary research component.

A Priority Search Tree combines search-tree ordering on one dimension with priority ordering on another.

SpatialEstate uses it for a three-sided query:

```text
longitude_min <= longitude <= longitude_max

price >= minimum_price
```

For a balanced PST supporting the classical three-sided reporting problem, the theoretical query complexity is:

**O(log n + k)**

Where:

- `n` = number of indexed records.
- `k` = number of reported results.

Actual performance depends on implementation and workload.

### C. R-tree

An R-tree organizes spatial objects using bounding regions.

It supports geographic bounding-box searches using latitude and longitude constraints.

### Algorithm Comparison

| Algorithm | Search Strategy | Role |
|---|---|---|
| Linear Search | Sequential scanning | Baseline |
| Priority Search Tree | Longitude ordering + price priority | Three-sided range searching |
| R-tree | Multidimensional spatial indexing | Geographic range searching |

---

## 06 / PERFORMANCE BENCHMARKS

The reproducible local run in [day3-local.json](backend/benchmarks/day3-local.json)
uses longitude 78.3–78.6, latitude 17.3–17.5 and a minimum price of INR 5,000,000.
It includes nine timed queries after one warmup per algorithm.

| Algorithm | Workload | Results | Work | Median query | Index build |
|---|---|---:|---:|---:|---:|
| Linear | Longitude and price | 1,685 | 3,362 records | 0.5239 ms | None |
| PST | Longitude and price | 1,685 | 1,935 nodes | 1.0679 ms | 36.7811 ms |
| R-tree | Longitude and latitude | 1,547 | 1,547 candidates | 1.3046 ms | 126.7274 ms |

The linear and PST result IDs matched in this run. R-tree answers a different
rectangle query and does not apply the price threshold, so its timing and
result count cannot establish a speed advantage for the same workload.
Measurements vary by machine and load. No speedup is claimed.

Run from `backend/` to reproduce the measurement on your database.

```bash
python manage.py benchmark_properties --longitude-min 78.3 --longitude-max 78.6 \
  --latitude-min 17.3 --latitude-max 17.5 --min-price 5000000 --iterations 9
```

The command prints JSON with raw query samples, medians, result and work
counts, and one construction measurement per index. Each index is built once
and reused for the warmup and timed queries. The query timer covers the search
method and result packaging, and excludes database loading and HTTP overhead.
Python allocation tracing misses native R-tree allocations, so memory usage
is not reported. Results can be affected by execution order and system load.

The same report is available from `GET /api/properties/benchmark/` using
`longitude_min`, `longitude_max`, `latitude_min`, `latitude_max`,
`min_price` and optional `iterations` (1–30, default 7). Invalid parameters
return HTTP 400 with an `error` message. The original search endpoint remains
available with its existing response structure.

---

## 07 / DATASET

The application works with a Hyderabad real-estate dataset.

| Metric | Records |
|---|---:|
| Total property records | 3,663 |
| Records with coordinates | 3,362 |
| Records without coordinates | 301 |

Spatial searches exclude records without valid geographic coordinates.

**Geographic precision:** Coordinates are locality-level approximations, not exact property locations.

---

## 08 / SYSTEM ARCHITECTURE

The frontend communicates with the Django backend through REST APIs. The backend processes property data and executes the selected search approach.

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

---

## 09 / TECHNOLOGY STACK

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Mapping | Leaflet |
| Backend | Python, Django |
| API | Django REST Framework |
| Data Processing | Pandas, NumPy |
| Spatial Indexing | Priority Search Tree, R-tree |
| Local Database | SQLite |

---

## 10 / API REFERENCE

**Base URL**

```text
http://127.0.0.1:8000/api
```

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/properties/` | Retrieve property records |
| GET | `/properties/search/` | Execute algorithmic search |

### Example: Priority Search Tree

```http
GET /api/properties/search/?algorithm=pst&longitude_min=78.3&longitude_max=78.6&min_price=5000000
```

### Example: R-tree

```http
GET /api/properties/search/?algorithm=rtree&longitude_min=78.3&longitude_max=78.6&latitude_min=17.3&latitude_max=17.5&min_price=5000000
```

---

## 11 / LOCAL SETUP

### Prerequisites

- Python 3.12+
- Node.js and npm
- Git

### Step 1 — Clone the Repository

```bash
git clone https://github.com/Sowmya07484/spatialestate.git

cd spatialestate
```

### Step 2 — Backend Setup

```bash
cd backend

python3.12 -m venv venv

source venv/bin/activate

pip install -r requirements.txt

python manage.py migrate

python manage.py import_properties

python manage.py runserver
```

Backend:

```text
http://127.0.0.1:8000/
```

### Step 3 — Frontend Setup

Open another terminal in the project root.

```bash
npm install

npm run dev
```

Frontend:

```text
http://localhost:5173/
```

**Note:** Import only into an empty database. The import command refuses to
duplicate existing records unless explicitly forced. Geocoding is a separate
step and may require network access and the provider's usage limits.

---

## 12 / LIMITATIONS & FUTURE SCOPE

- Improve geographic coordinate precision.
- Evaluate algorithms using equivalent query workloads.
- Benchmark larger property datasets.
- Measure memory consumption and repeated-query performance.
- Expand spatial query capabilities.
- Improve index reuse and query efficiency.

---

## 13 / BACKEND AND DEPLOYMENT

The Django REST API loads property records from the configured database.
Linear Search and PST use valid longitude and price values. R-tree also
requires a valid latitude. Missing, nonfinite and out-of-range stored
coordinates are excluded from the relevant searches. Search responses retain
their existing result and timing fields.

Set the following variables in the backend hosting environment. The project
does not automatically load the root `.env.example` file into Django.

| Variable | Purpose |
|---|---|
| `DEBUG` | Set to `False` in production. The management script defaults to local debug mode. |
| `SECRET_KEY` | Required when debug is off. Generate a unique secret and keep it in the hosting secret store. |
| `ALLOWED_HOSTS` | Comma separated API hostnames, without schemes. |
| `CORS_ALLOWED_ORIGINS` | Comma separated frontend origins, including `https://`. |
| `CSRF_TRUSTED_ORIGINS` | Trusted origins for cross-origin Django forms, if used. |
| `DATABASE_URL` | Database connection URL. Defaults to local SQLite. Use a persistent database in production. |
| `SECURE_SSL_REDIRECT` | Defaults to true outside debug mode. |
| `SECURE_HSTS_SECONDS` | Defaults to 0. Set an appropriate duration after confirming HTTPS works for the deployment. |
| `SECURE_HSTS_INCLUDE_SUBDOMAINS`, `SECURE_HSTS_PRELOAD` | Optional and disabled by default. Enable only when all affected subdomains support HTTPS and the domain owner accepts preload requirements. |
| `TRUST_PROXY_SSL_HEADER` | Enable only behind a trusted proxy that strips and sets `X-Forwarded-Proto`. |
| `EMAIL_BACKEND` | Optional Django mail backend. Production defaults to SMTP. |

Set `VITE_API_BASE_URL` to the public API base including `/api` when building
the frontend. Run migrations and `collectstatic` with the production settings
before serving the WSGI application through the hosting platform. Run
`python manage.py check --deploy` with the same environment. No live deployment
was verified in this sprint.

### Verification

The local Django system check and complete test suite passed with 20 tests.
Tests cover the search algorithms against brute force, duplicate coordinates,
empty results, invalid parameters, missing coordinates, the benchmark API
and command, and production settings. The benchmark report above was measured
against a local SQLite copy containing 3,663 records.

Search now filters null coordinates in SQL before materializing rows. In a
local nine-run warm-cache read of that database, loading all 3,663 rows took
a median 46.911 ms, loading 3,362 rows with longitude took 44.978 ms, and
loading 3,362 rows with both coordinates took 47.408 ms. The change avoids
materializing 301 rows. These measurements do not establish a consistent
latency improvement.

The previously tracked SQLite database contains account password hashes.
The database has been removed from Git tracking and remains on the local
machine. Rotate affected credentials and review repository history for
exposure. Removing a file from the current tree does not remove it from
earlier commits. History cleanup requires a coordinated repository decision.

Indexes are rebuilt per search request. The benchmark endpoint is public and
can consume CPU for repeated requests. Configure rate limits at the hosting
layer before exposing it to unrestricted traffic. Coordinates are approximate
locality positions. Native R-tree memory is not measured, and comparisons with
equivalent spatial predicates remain future work.
