
import time
from dataclasses import dataclass


@dataclass
class PSTNode:
    point: dict
    split_longitude: float
    left: object = None
    right: object = None


class PrioritySearchTree:

    def __init__(self, properties):
        start_time = time.perf_counter()

        # Assign unique identifiers to handle duplicate longitudes
        points = [
            (prop["longitude"], i, prop)
            for i, prop in enumerate(properties)
        ]

        points.sort(key=lambda item: (item[0], item[1]))

        self.root = self._build(points)

        self.construction_time_ms = (
            time.perf_counter() - start_time
        ) * 1000

    def _build(self, points):

        if not points:
            return None

        # Select median longitude for balanced partitioning
        mid = len(points) // 2
        split_longitude = points[mid][0]
        split_key = (points[mid][0], points[mid][1])

        # Select maximum-price property as the root
        max_index = max(
            range(len(points)),
            key=lambda i: points[i][2]["price"]
        )

        max_point = points[max_index][2]

        remaining = (
            points[:max_index] + points[max_index + 1:]
        )

        # Partition remaining points using the median key
        left_points = [
            p for p in remaining
            if (p[0], p[1]) <= split_key
        ]

        right_points = [
            p for p in remaining
            if (p[0], p[1]) > split_key
        ]

        node = PSTNode(
            point=max_point,
            split_longitude=split_longitude
        )

        node.left = self._build(left_points)
        node.right = self._build(right_points)

        return node

    def search(self, longitude_min, longitude_max, min_price):

        start_time = time.perf_counter()

        results = []
        nodes_visited = 0

        def _search(node):

            nonlocal nodes_visited

            if node is None:
                return

            nodes_visited += 1

            point = node.point

            # Heap property: prune if maximum price is too low
            if point["price"] < min_price:
                return

            # Check whether the root point satisfies the query
            if (
                longitude_min <= point["longitude"] <= longitude_max
                and point["price"] >= min_price
            ):
                results.append(point)

            # Explore left subtree if its longitude range may overlap
            if longitude_min <= node.split_longitude:
                _search(node.left)

            # Explore right subtree if its longitude range may overlap
            if longitude_max >= node.split_longitude:
                _search(node.right)

        _search(self.root)

        execution_time_ms = (
            time.perf_counter() - start_time
        ) * 1000

        return {
            "algorithm": "Priority Search Tree",
            "results": results,
            "result_count": len(results),
            "nodes_visited": nodes_visited,
            "execution_time_ms": round(execution_time_ms, 4),
            "construction_time_ms": round(
                self.construction_time_ms, 4
            )
        }
