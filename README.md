# SpatialEstate

<p align="center">

### INTELLIGENT REAL ESTATE SEARCH THROUGH SPATIAL INDEXING

*Explore. Index. Compare. Discover.*

</p>

<p align="center">
  <img src="assets/spatialestate-hero.png" alt="SpatialEstate" width="100%">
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

Observed local measurements from the current implementation.

### Query Performance

| Algorithm | Results | Nodes / Records Examined | Execution Time |
|---|---:|---:|---:|
| Linear Search | 1,685 | 3,362 | 0.94–1.11 ms |
| Priority Search Tree | 1,685 | 1,935 | 1.13–1.34 ms |
| R-tree | 1,547 | 1,547 | 1.69 ms |

### Index Construction

| Index | Construction Time |
|---|---:|
| Priority Search Tree | 40.99 ms |
| R-tree | 107.04 ms |

**Benchmark interpretation:** These measurements come from local runs and may vary across environments. The R-tree uses latitude/longitude bounding-box constraints, whereas Linear Search and PST use longitude and minimum-price constraints. Their result sets are not directly comparable.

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

**Note:** Migrations create the database schema. The populated property dataset must also be imported to reproduce the current application data.

---

## 12 / LIMITATIONS & FUTURE SCOPE

- Improve geographic coordinate precision.
- Evaluate algorithms using equivalent query workloads.
- Benchmark larger property datasets.
- Measure memory consumption and repeated-query performance.
- Expand spatial query capabilities.
- Improve index reuse and query efficiency.

---

<p align="center">

### EXPLORE. INDEX. COMPARE. DISCOVER.

**SpatialEstate**

*Applying spatial data structures to real-world property discovery.*

</p>
