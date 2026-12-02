
import time


def linear_search(properties, longitude_min, longitude_max, min_price):
    """
    Baseline linear search.

    Searches properties using:
    Longitude range: [longitude_min, longitude_max]
    Price condition: price >= min_price
    """

    start_time = time.perf_counter()

    results = []
    records_examined = 0

    for property in properties:
        records_examined += 1

        if (
            longitude_min <= property["longitude"] <= longitude_max
            and property["price"] >= min_price
        ):
            results.append(property)

    execution_time = (time.perf_counter() - start_time) * 1000

    return {
        "algorithm": "Linear Search",
        "results": results,
        "result_count": len(results),
        "records_examined": records_examined,
        "execution_time_ms": round(execution_time, 4),
    }

