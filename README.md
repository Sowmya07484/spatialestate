# SpatialEstate

### Intelligent Real Estate Search Through Spatial Indexing

\<p align="center">
&#x20; \<strong>Search smarter. Index faster. Explore property data spatially.\</strong>
\</p>

\<p align="center">
&#x20; \<a href="[https://github.com/Sowmya07484/spatialestate](https://github.com/Sowmya07484/spatialestate)">
&#x20;   \<img src="[https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge\&logo=github)" alt="GitHub">
&#x20; \</a>
&#x20; \<a href="[https://github.com/Sowmya07484/spatialestate/issues](https://github.com/Sowmya07484/spatialestate/issues)">
&#x20;   \<img src="[https://img.shields.io/badge/Issues-Report%20a%20Bug-red?style=for-the-badge&logo=github](https://img.shields.io/badge/Issues-Report%20a%20Bug-red?style=for-the-badge\&logo=github)" alt="Issues">
&#x20; \</a>
&#x20; \<a href="[https://github.com/Sowmya07484/spatialestate/stargazers](https://github.com/Sowmya07484/spatialestate/stargazers)">
&#x20;   \<img src="[https://img.shields.io/github/stars/Sowmya07484/spatialestate?style=for-the-badge&logo=github&color=yellow](https://img.shields.io/github/stars/Sowmya07484/spatialestate?style=for-the-badge\&logo=github\&color=yellow)" alt="Stars">
&#x20; \</a>
\</p>

\<p align="center">
&#x20; \<img src="[https://img.shields.io/badge/Python-3.12+-3776AB?style=flat-square&logo=python&logoColor=white](https://img.shields.io/badge/Python-3.12+-3776AB?style=flat-square\&logo=python\&logoColor=white)" alt="Python">
&#x20; \<img src="[https://img.shields.io/badge/Django-092E20?style=flat-square&logo=django](https://img.shields.io/badge/Django-092E20?style=flat-square\&logo=django)" alt="Django">
&#x20; \<img src="[https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black](https://img.shields.io/badge/React-61DAFB?style=flat-square\&logo=react\&logoColor=black)" alt="React">
&#x20; \<img src="[https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white](https://img.shields.io/badge/Vite-646CFF?style=flat-square\&logo=vite\&logoColor=white)" alt="Vite">
&#x20; \<img src="[https://img.shields.io/badge/Leaflet-199900?style=flat-square&logo=leaflet](https://img.shields.io/badge/Leaflet-199900?style=flat-square\&logo=leaflet)" alt="Leaflet">
\</p>

---

## Overview

**SpatialEstate** is a geospatial real-estate search and algorithm benchmarking platform that explores how spatial data structures can make property discovery more efficient.

The project implements and compares three search approaches — **Linear Search, Priority Search Tree (PST), and R-tree** — through an interactive application built around real-estate data.

Its primary research focus is the application of Priority Search Trees to three-sided range queries involving geographic coordinates and property prices.

## Features

- **Interactive Dashboard** — Explore property statistics and dataset coverage.
- **Spatial Search** — Discover properties using geographic and price constraints.
- **Algorithm Comparison** — Switch between Linear Search, PST, and R-tree.
- **Performance Benchmarking** — Examine execution time, visited nodes, and index construction cost.
- **Property Explorer** — Browse individual property records.
- **Interactive Maps** — Visualize geocoded property locations.
- **REST API** — Access property data and search functionality through Django.

## Application Preview

\<!-- Add actual screenshots to screenshots/ and uncomment these images. -->

| Dashboard                                          | Spatial Search                                               |
| -------------------------------------------------- | ------------------------------------------------------------ |
| \<!-- ![Dashboard]\(screenshots/dashboard.png) --> | \<!-- ![Spatial Search]\(screenshots/spatial-search.png) --> |

| Algorithm Benchmark                                | Property Explorer                                                  |
| -------------------------------------------------- | ------------------------------------------------------------------ |
| \<!-- ![Benchmark]\(screenshots/benchmark.png) --> | \<!-- ![Property Explorer]\(screenshots/property-explorer.png) --> |

## How It Works

SpatialEstate compares three approaches to property searching.

| Algorithm            | Approach                               | Purpose                          |
| -------------------- | -------------------------------------- | -------------------------------- |
| Linear Search        | Sequential record scanning             | Baseline comparison              |
| Priority Search Tree | Longitude ordering with price priority | Three-sided range queries        |
| R-tree               | Multidimensional spatial indexing      | Geographic bounding-box searches |

### Priority Search Tree — Core Research Focus

The PST combines a search-tree ordering on longitude with a priority ordering on property price.

The implemented query identifies properties satisfying:

[
x\_{\min} \leq longitude \leq x\_{\max}
]

[
price \geq minimum_price
]

For a balanced PST supporting this classical three-sided query, the theoretical reporting bound is (O(\log n+k)), where (k) is the number of reported properties. Actual performance depends on implementation and workload.

## Benchmark Results

Observed local measurements from the current implementation:

| Algorithm            | Results | Nodes / Records Examined | Execution Time |
| -------------------- | ------: | -----------------------: | -------------: |
| Linear Search        |   1,685 |                    3,362 |   0.94–1.11 ms |
| Priority Search Tree |   1,685 |                    1,935 |   1.13–1.34 ms |
| R-tree               |   1,547 |                    1,547 |        1.69 ms |

**Index construction:**

| Index                | Construction Time |
| -------------------- | ----------------: |
| Priority Search Tree |          40.99 ms |
| R-tree               |         107.04 ms |

*Measurements are from local runs and may vary by environment. The R-tree uses latitude/longitude bounds, while Linear Search and PST use longitude and minimum-price constraints. Their result sets are not directly comparable.*

## Dataset

| Metric                      | Count |
| --------------------------- | ----: |
| Total property records      | 3,663 |
| Records with coordinates    | 3,362 |
| Records without coordinates |   301 |

Spatial searches exclude records without valid geographic coordinates.

*Coordinates are locality-level approximations, not exact property locations.*

## Tech Stack

| Layer                       | Technologies              |
| --------------------------- | ------------------------- |
| Frontend                    | React, Vite, Tailwind CSS |
| Mapping                     | Leaflet                   |
| Backend                     | Python, Django            |
| API                         | Django REST Framework     |
| Data Processing             | Pandas, NumPy             |
| Spatial Indexing            | R-tree                    |
| Local Database              | SQLite                    |
| Planned Production Database | PostgreSQL                |

## Architecture

```text
             React + Vite Frontend
                      |
                 REST API
                      |
               Django Backend
                      |
                Search Engine
                      |
          +-----------+-----------+
          |           |           |
        Linear       PST         R-tree
        Search       Index       Index
          |           |           |
          +-----------+-----------+
                      |
               Property Data
                      |
              Search Results
                      |
             Dashboard + Map
```

## Getting Started

### Prerequisites

- Python 3.12+
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Sowmya07484/spatialestate.git
cd spatialestate
```

### 2. Start the backend

```bash
cd backend

python3.12 -m venv venv
source venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Backend: `http://127.0.0.1:8000/`

### 3. Start the frontend

Open another terminal:

```bash
cd spatialestate
npm install
npm run dev
```

Frontend: `http://localhost:5173/`

*Database migrations create the schema; the populated property dataset must also be imported to reproduce the current application data.*

## API Endpoints

Base URL: `http://127.0.0.1:8000/api`

| Method | Endpoint              | Description                |
| ------ | --------------------- | -------------------------- |
| GET    | `/properties/`        | Retrieve properties        |
| GET    | `/properties/search/` | Execute algorithmic search |

Example PST query:

```http
GET /api/properties/search/?algorithm=pst&longitude_min=78.3&longitude_max=78.6&min_price=5000000
```

Example R-tree query:

```http
GET /api/properties/search/?algorithm=rtree&longitude_min=78.3&longitude_max=78.6&latitude_min=17.3&latitude_max=17.5&min_price=5000000
```

## Limitations & Future Scope

- Improve geographic coordinate precision.
- Compare all algorithms using equivalent query workloads.
- Evaluate performance across larger datasets.
- Measure memory usage and repeated-query performance.
- Expand spatial query capabilities.
- Complete production deployment with persistent database hosting.

## Author

**N. V. Sowmya**

Computer Science and Engineering

Research interests: Spatial Data Structures, Algorithms, Geospatial Computing, and Backend Development.

\<p>   \<a href="[https://github.com/Sowmya07484](https://github.com/Sowmya07484)">     \<img src="[https://img.shields.io/badge/GitHub-Sowmya07484-181717?style=for-the-badge&logo=github](https://img.shields.io/badge/GitHub-Sowmya07484-181717?style=for-the-badge\&logo=github)" alt="GitHub">   \</a>   \<a href="[https://linkedin.com/in/n-v-sowmya/](https://linkedin.com/in/n-v-sowmya/)">     \<img src="[https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge\&logo=linkedin)" alt="LinkedIn">   \</a> \</p>

---

\<p align="center">
&#x20; \<strong>SpatialEstate\</strong>\<br>
&#x20; \<em>Explore. Index. Compare. Discover.\</em>
\</p>
