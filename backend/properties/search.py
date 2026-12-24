"""Shared validation and record loading for search and benchmarks."""
import math

from .models import Property

ALGORITHMS = ("linear", "pst", "rtree")


def number_param(params, name):
    raw = params.get(name, "").strip()
    if not raw:
        raise ValueError(f"{name} is required.")
    try:
        value = float(raw)
    except ValueError:
        raise ValueError(f"{name} must be a number.") from None
    if not math.isfinite(value):
        raise ValueError(f"{name} must be a finite number.")
    return value


def range_params(params, prefix):
    low = number_param(params, f"{prefix}_min")
    high = number_param(params, f"{prefix}_max")
    if low > high:
        raise ValueError(f"{prefix}_min cannot be greater than {prefix}_max.")
    return low, high


def parse_query(params, algorithm):
    if algorithm not in ALGORITHMS:
        raise ValueError("Choose linear, pst or rtree.")
    longitude_min, longitude_max = range_params(params, "longitude")
    query = {
        "longitude_min": longitude_min,
        "longitude_max": longitude_max,
        "min_price": number_param(params, "min_price"),
    }
    if algorithm == "rtree":
        query["latitude_min"], query["latitude_max"] = range_params(params, "latitude")
    return query


def coordinate_or_none(value, limit):
    if value is None or not math.isfinite(value) or abs(value) > limit:
        return None
    return float(value)


def load_search_records(require_latitude=False):
    # Filter in SQL so missing coordinates never become Python dictionaries.
    queryset = Property.objects.filter(longitude__isnull=False)
    if require_latitude:
        queryset = queryset.filter(latitude__isnull=False)
    records = []
    for prop in queryset.values():
        longitude = coordinate_or_none(prop["longitude"], 180)
        latitude = coordinate_or_none(prop["latitude"], 90)
        if longitude is None or (require_latitude and latitude is None):
            continue
        records.append({
            **prop,
            "price": float(prop["price"]),
            "longitude": longitude,
            "latitude": latitude,
        })
    return records


def parse_iterations(params):
    raw = params.get("iterations", "7").strip()
    try:
        iterations = int(raw)
    except ValueError:
        raise ValueError("iterations must be an integer from 1 to 30.") from None
    if not 1 <= iterations <= 30:
        raise ValueError("iterations must be an integer from 1 to 30.")
    return iterations
