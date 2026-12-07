# SpatialEstate

### Spatial Indexing for Intelligent Real Estate Search

\<p align="center">   \<strong>Search smarter. Index faster. Explore property data spatially.\</strong> \</p>

\<p align="center">   \<a href="[https://github.com/Sowmya07484/spatialestate](https://github.com/Sowmya07484/spatialestate)">     \<img src="[https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge\&logo=github)" alt="GitHub Repository"/>   \</a>   \<a href="[https://github.com/Sowmya07484/spatialestate/issues](https://github.com/Sowmya07484/spatialestate/issues)">     \<img src="[https://img.shields.io/badge/Report-Issue-red?style=for-the-badge&logo=github](https://img.shields.io/badge/Report-Issue-red?style=for-the-badge\&logo=github)" alt="Report Issue"/>   \</a>   \<a href="[https://github.com/Sowmya07484/spatialestate/stargazers](https://github.com/Sowmya07484/spatialestate/stargazers)">     \<img src="[https://img.shields.io/github/stars/Sowmya07484/spatialestate?style=for-the-badge&logo=github&color=yellow](https://img.shields.io/github/stars/Sowmya07484/spatialestate?style=for-the-badge\&logo=github\&color=yellow)" alt="GitHub Stars"/>   \</a>   \<a href="[https://github.com/Sowmya07484/spatialestate/network/members](https://github.com/Sowmya07484/spatialestate/network/members)">     \<img src="[https://img.shields.io/github/forks/Sowmya07484/spatialestate?style=for-the-badge&logo=github](https://img.shields.io/github/forks/Sowmya07484/spatialestate?style=for-the-badge\&logo=github)" alt="GitHub Forks"/>   \</a> \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/Python-3.12+-3776AB?style=flat-square&logo=python&logoColor=white](https://img.shields.io/badge/Python-3.12+-3776AB?style=flat-square\&logo=python\&logoColor=white)"/>   \<img src="[https://img.shields.io/badge/Django-Backend-092E20?style=flat-square&logo=django](https://img.shields.io/badge/Django-Backend-092E20?style=flat-square\&logo=django)"/>   \<img src="[https://img.shields.io/badge/React-Frontend-61DAFB?style=flat-square&logo=react](https://img.shields.io/badge/React-Frontend-61DAFB?style=flat-square\&logo=react)"/>   \<img src="[https://img.shields.io/badge/Vite-Build%20Tool-646CFF?style=flat-square&logo=vite&logoColor=white](https://img.shields.io/badge/Vite-Build%20Tool-646CFF?style=flat-square\&logo=vite\&logoColor=white)"/>   \<img src="[https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=flat-square&logo=postgresql&logoColor=white](https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=flat-square\&logo=postgresql\&logoColor=white)"/>   \<img src="[https://img.shields.io/badge/Leaflet-Maps-199900?style=flat-square&logo=leaflet&logoColor=white](https://img.shields.io/badge/Leaflet-Maps-199900?style=flat-square\&logo=leaflet\&logoColor=white)"/> \</p>

---

## Overview

**SpatialEstate** is a spatial real-estate search and algorithm benchmarking platform that explores how different indexing techniques can improve property discovery.

The project implements and compares three approaches:

- **Linear Search** — a straightforward baseline that examines property records.
- **Priority Search Tree (PST)** — a spatial indexing structure supporting three-sided range queries.
- **R-tree** — a spatial index designed for multidimensional geographic range searches.

Using a real-estate dataset containing thousands of property records, SpatialEstate provides an interactive interface to explore properties, execute spatial queries, and compare algorithm performance.

The central research question:

> How effectively can a Priority Search Tree support spatial real-estate queries compared with conventional search approaches?

## Features

| Feature                  | Description                                              |
| ------------------------ | -------------------------------------------------------- |
| Property Dashboard       | Explore the available real-estate dataset                |
| Spatial Search           | Filter properties using geographic and price constraints |
| Algorithm Selection      | Run Linear Search, PST, and R-tree                       |
| Performance Benchmarking | Compare execution time and search operations             |
| Property Explorer        | Browse individual property records                       |
| Interactive Map          | Visualize geocoded property locations                    |
| REST API                 | Access property data and algorithmic search endpoints    |

## The Algorithms

### 1. Linear Search

The baseline implementation iterates through the available geocoded property records and checks whether each record satisfies the query constraints.

**Purpose:** Establish a simple reference point for evaluating indexed search.

### 2. Priority Search Tree

The Priority Search Tree is the primary focus of this project.

It combines:

- A search-tree ordering on longitude.
- A heap-like priority ordering on price.

The implementation supports a three-sided range query:

[
x_1 \leq longitude \leq x_2
]

[
price \geq p\_{\min}
]

This allows the system to identify properties within a longitude interval that also satisfy a minimum price threshold.

**Purpose:** Investigate the effectiveness of a specialized spatial indexing structure for constrained property searches.

### 3. R-tree

The R-tree is used for multidimensional spatial indexing.

It organizes geographic objects using bounding rectangles and supports spatial range queries.

In this implementation, the R-tree query uses:

- Minimum longitude
- Maximum longitude
- Minimum latitude
- Maximum latitude

**Purpose:** Provide a geographic indexing comparison using two-dimensional spatial constraints.

> **Benchmarking note:** The R-tree currently uses latitude and longitude bounds, while Linear Search and PST use longitude and minimum-price constraints. Their result sets are therefore not directly equivalent. Performance figures should be interpreted with this difference in mind.

## Benchmark Results

The following are observed local benchmark results from the current dataset. Execution times can vary between runs and machines.

| Algorithm            | Results | Operations / Records Examined | Observed Time |
| -------------------- | ------: | ----------------------------: | ------------: |
| Linear Search        |   1,685 |                         3,362 |  0.94–1.11 ms |
| Priority Search Tree |   1,685 |                         1,935 |  1.13–1.34 ms |
| R-tree               |   1,547 |                         1,547 |       1.69 ms |

### Index Construction

| Index                | Observed Construction Time |
| -------------------- | -------------------------: |
| Priority Search Tree |                   40.99 ms |
| R-tree               |                  107.04 ms |

These measurements are illustrative results from a local run, not universal performance guarantees.

**Key observation:** The PST visited fewer nodes than the number of records examined by the Linear Search baseline for the tested query. However, its measured execution time was not lower in that run. Index construction cost and query characteristics also matter when evaluating indexing structures.

## Dataset

The current database contains:

| Metric                      | Count |
| --------------------------- | ----: |
| Total property records      | 3,663 |
| Records with coordinates    | 3,362 |
| Records without coordinates |   301 |

Records without valid geographic coordinates are excluded from spatial indexing and spatial benchmark queries.

**Geocoding limitation:** Coordinates are based on locality-level approximate locations rather than exact property addresses. Map markers should therefore be interpreted as approximate geographic positions, not precise property locations.

## Technology Stack

| Layer            | Technology                                        |
| ---------------- | ------------------------------------------------- |
| Frontend         | React                                             |
| Build Tool       | Vite                                              |
| Styling          | Tailwind CSS                                      |
| Maps             | Leaflet                                           |
| Backend          | Python, Django                                    |
| API              | Django REST Framework                             |
| Data Processing  | Pandas, NumPy                                     |
| Spatial Indexing | R-tree                                            |
| Database         | SQLite locally; PostgreSQL planned for deployment |

## System Architecture

```text
                  SPATIALESTATE
                        |
          +-------------+-------------+
          |                           |
     React Frontend              Django Backend
          |                           |
     Dashboard                  REST API
     Spatial Search                  |
     Benchmarking              Search Engine
     Property Explorer               |
          |              +-----------+-----------+
      Leaflet Map        |           |           |
                     Linear       Priority      R-tree
                     Search       Search Tree   Index
                                  (PST)
          |                           |
          +---------------------------+
                        |
                  Property Database
```

## API Documentation

Base URL (local):

```text
http://127.0.0.1:8000/api
```

### Get Properties

```http
GET /api/properties/
```

Returns the available property records.

### Linear Search

```http
GET /api/properties/search/?algorithm=linear&longitude_min=78.3&longitude_max=78.6&min_price=5000000
```

### Priority Search Tree

```http
GET /api/properties/search/?algorithm=pst&longitude_min=78.3&longitude_max=78.6&min_price=5000000
```

### R-tree Search

```http
GET /api/properties/search/?algorithm=rtree&longitude_min=78.3&longitude_max=78.6&latitude_min=17.3&latitude_max=17.5&min_price=5000000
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

### 2. Set up the backend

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

### 3. Set up the frontend

Open a second terminal:

```bash
cd spatialestate
npm install
npm run dev
```

Frontend:

```text
http://localhost:5173/
```

## Project Structure

```text
spatialestate/
│
├── algorithms/
│   ├── Linear Search implementation
│   ├── Priority Search Tree implementation
│   └── R-tree implementation
│
├── backend/
│   ├── config/
│   ├── properties/
│   ├── algorithms/
│   ├── data/
│   ├── manage.py
│   └── requirements.txt
│
├── src/
│   ├── components/
│   ├── pages/
│   └── api.js
│
├── public/
├── index.html
├── package.json
└── README.md
```

*The directory listing above is a high-level representation; individual files may vary as the project evolves.*

## Research Scope and Limitations

- The PST implementation focuses on longitude and minimum-price constraints rather than a complete two-dimensional geographic query.
- The R-tree uses geographic bounding-box constraints, so its workload differs from the PST and Linear Search workload.
- Locality-centre geocoding provides approximate rather than exact property coordinates.
- Missing-coordinate records are excluded from spatial queries.
- Benchmark timings depend on the query, dataset, hardware, and index construction overhead.

## Future Enhancements

- Deploy the frontend and backend for public access.
- Integrate a persistent hosted PostgreSQL database.
- Support additional spatial query types.
- Improve geocoding precision.
- Expand benchmark experiments across different query ranges and dataset sizes.
- Evaluate query time, index construction time, memory usage, and scalability.
- Add reproducible benchmark reports and visual comparisons.

## Contributing

Contributions, suggestions, and research discussions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Submit a pull request.

For bugs or feature suggestions, use the [Issues](https://github.com/Sowmya07484/spatialestate/issues) section.

## Author

**N. V. Sowmya**

Computer Science and Engineering
Research interest: Spatial Data Structures, Algorithms, and Backend Development

- GitHub: [@Sowmya07484](https://github.com/Sowmya07484)
- LinkedIn: [N. V. Sowmya](https://linkedin.com/in/n-v-sowmya/)

---

\<p align="center">   \<strong>SpatialEstate — Bringing spatial algorithms into real-world property discovery.\</strong> \</p>

\<p align="center">   If you find this project interesting, consider giving it a ⭐ on GitHub! \</p>
