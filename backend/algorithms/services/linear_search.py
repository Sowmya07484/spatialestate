
import time


def linear_search(properties, longitude_min, longitude_max, min_price):
    start_time = time.perf_counter()

    results = []
    records_examined = 0

    for prop in properties:
        records_examined += 1

        if (
            longitude_min <= prop["longitude"] <= longitude_max
            and prop["price"] >= min_price
        ):
            results.append(prop)

    execution_time = (time.perf_counter() - start_time) * 1000

    return {
        "algorithm": "Linear Search",
        "results": results,
        "result_count": len(results),
        "records_examined": records_examined,
        "execution_time_ms": round(execution_time, 4),
    }
