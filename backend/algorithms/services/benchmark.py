"""Measure separate query workloads against one in-memory dataset snapshot."""
from statistics import median
from time import perf_counter_ns

from .linear_search import linear_search
from .pst import PrioritySearchTree
from .rtree_search import RTreeSearch


def elapsed_ms(start):
    return (perf_counter_ns() - start) / 1_000_000


def benchmark(records, query, iterations, dataset_size):
    """Build each index once, warm each query once, then time repeated searches."""
    spatial_records = [p for p in records if p["latitude"] is not None]
    x1, x2 = query["longitude_min"], query["longitude_max"]
    y1, y2 = query["latitude_min"], query["latitude_max"]
    price = query["min_price"]

    start = perf_counter_ns()
    pst = PrioritySearchTree(records)
    pst_build = elapsed_ms(start)
    start = perf_counter_ns()
    rtree = RTreeSearch(spatial_records)
    rtree_build = elapsed_ms(start)

    workloads = (
        ("linear", "longitude_price", lambda: linear_search(records, x1, x2, price), None),
        ("pst", "longitude_price", lambda: pst.search(x1, x2, price), pst_build),
        ("rtree", "longitude_latitude", lambda: rtree.search(x1, x2, y1, y2), rtree_build),
    )
    measurements = {}
    result_ids = {}
    for name, workload, search, build_ms in workloads:
        warmup = search()
        result_ids[name] = {p["id"] for p in warmup["results"]}
        samples = []
        last = warmup
        for _ in range(iterations):
            start = perf_counter_ns()
            last = search()
            samples.append(elapsed_ms(start))
        measurements[name] = {
            "workload": workload,
            "index_construction_ms": round(build_ms, 4) if build_ms is not None else None,
            "median_execution_ms": round(median(samples), 4),
            "execution_samples_ms": [round(sample, 4) for sample in samples],
            "result_count": last["result_count"],
            "records_examined": last.get("records_examined"),
            "nodes_visited": last.get("nodes_visited"),
        }
    return {
        "dataset_size": dataset_size,
        "longitude_eligible": len(records),
        "spatial_eligible": len(spatial_records),
        "iterations": iterations,
        "warmup_iterations": 1,
        "query": query,
        "measurements": measurements,
        "linear_pst_same_results": result_ids["linear"] == result_ids["pst"],
        "workload_note": (
            "Linear and PST use longitude and minimum price. R-tree uses longitude "
            "and latitude only. Their timings and result sets are not directly comparable."
        ),
        "memory": {
            "measured": False,
            "reason": "Python allocation tracing does not capture native R-tree memory reliably.",
        },
    }
