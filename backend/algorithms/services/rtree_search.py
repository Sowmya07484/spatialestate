
import time
from rtree import index


class RTreeSearch:

    def __init__(self, properties):
        self.properties = properties
        self.tree = index.Index()

        start_time = time.perf_counter()

        for i, prop in enumerate(properties):
            longitude = prop["longitude"]
            latitude = prop["latitude"]

            self.tree.insert(
                i,
                (longitude, latitude, longitude, latitude)
            )

        self.construction_time_ms = (
            time.perf_counter() - start_time
        ) * 1000

    def search(self, longitude_min, longitude_max,
               latitude_min, latitude_max):

        start_time = time.perf_counter()

        candidates = list(
            self.tree.intersection(
                (
                    longitude_min,
                    latitude_min,
                    longitude_max,
                    latitude_max
                )
            )
        )

        results = []
        records_examined = 0

        for i in candidates:
            records_examined += 1
            prop = self.properties[i]

            if (
                longitude_min <= prop["longitude"] <= longitude_max
                and latitude_min <= prop["latitude"] <= latitude_max
            ):
                results.append(prop)

        execution_time_ms = (
            time.perf_counter() - start_time
        ) * 1000

        return {
            "algorithm": "R-tree",
            "results": results,
            "result_count": len(results),
            "records_examined": records_examined,
            "execution_time_ms": round(execution_time_ms, 4),
            "construction_time_ms": round(
                self.construction_time_ms, 4
            )
        }
