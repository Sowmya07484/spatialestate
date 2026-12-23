import math
import os
import random
import subprocess
import sys
from pathlib import Path

from django.core.management import CommandError, call_command
from django.test import SimpleTestCase
from rest_framework.test import APITestCase

from algorithms.services.linear_search import linear_search
from algorithms.services.pst import PrioritySearchTree
from algorithms.services.rtree_search import RTreeSearch

from .models import Property

URL = "/api/properties/search/"


def make_property(title, price, longitude, latitude):
    return Property.objects.create(
        title=title, property_type="Apartment", price=price,
        longitude=longitude, latitude=latitude,
        city="Hyderabad", address="Hyderabad",
    )


def ids(result):
    return sorted(item["id"] for item in result["results"])


class AlgorithmCorrectnessTests(SimpleTestCase):
    """Compare the indexes with brute force, including duplicate points."""

    def setUp(self):
        rng = random.Random(7)
        # A coarse grid forces many equal longitudes, prices and coordinates.
        self.records = [
            {
                "id": i,
                "longitude": rng.randint(0, 8) / 10,
                "latitude": rng.randint(0, 8) / 10,
                "price": float(rng.randint(1, 6)),
            }
            for i in range(300)
        ]
        self.rng = rng

    def bounds(self):
        return sorted(self.rng.randint(-1, 9) / 10 for _ in range(2))

    def test_linear_and_pst_match_brute_force(self):
        tree = PrioritySearchTree(self.records)
        for _ in range(200):
            low, high = self.bounds()
            price = self.rng.randint(0, 7)
            expected = [
                r["id"] for r in self.records
                if low <= r["longitude"] <= high and r["price"] >= price
            ]
            self.assertEqual(ids(linear_search(self.records, low, high, price)), expected)
            self.assertEqual(ids(tree.search(low, high, price)), expected)

    def test_rtree_matches_brute_force(self):
        tree = RTreeSearch(self.records)
        for _ in range(200):
            x1, x2 = self.bounds()
            y1, y2 = self.bounds()
            expected = [
                r["id"] for r in self.records
                if x1 <= r["longitude"] <= x2 and y1 <= r["latitude"] <= y2
            ]
            self.assertEqual(ids(tree.search(x1, x2, y1, y2)), expected)

    def test_empty_input(self):
        self.assertEqual(linear_search([], 0, 1, 0)["results"], [])
        self.assertEqual(PrioritySearchTree([]).search(0, 1, 0)["results"], [])
        self.assertEqual(RTreeSearch([]).search(0, 1, 0, 1)["results"], [])


class SearchEndpointTests(APITestCase):
    def setUp(self):
        self.complete = make_property("Mapped", 6_000_000, 78.45, 17.40)
        self.longitude_only = make_property("Longitude only", 7_000_000, 78.46, None)
        make_property("Unlocated", 8_000_000, None, None)
        self.query = {
            "longitude_min": 78.3, "longitude_max": 78.6,
            "latitude_min": 17.2, "latitude_max": 17.6,
            "min_price": 5_000_000,
        }

    def search(self, algorithm, **overrides):
        return self.client.get(URL, {**self.query, "algorithm": algorithm, **overrides})

    def test_linear_and_pst_accept_longitude_only_records(self):
        for algorithm in ("linear", "pst"):
            response = self.search(algorithm)
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.data["result_count"], 2)
            self.assertEqual(ids(response.data), sorted([self.complete.id, self.longitude_only.id]))

    def test_rtree_skips_records_without_both_coordinates(self):
        response = self.search("rtree")
        self.assertEqual(ids(response.data), [self.complete.id])

    def test_boundaries_are_inclusive(self):
        for algorithm in ("linear", "pst", "rtree"):
            response = self.search(
                algorithm, longitude_min=78.45, longitude_max=78.45,
                latitude_min=17.40, latitude_max=17.40, min_price=6_000_000,
            )
            self.assertEqual(ids(response.data), [self.complete.id], algorithm)

    def test_empty_result(self):
        for algorithm in ("linear", "pst", "rtree"):
            response = self.search(algorithm, longitude_min=1, longitude_max=2)
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.data["results"], [])

    def test_invalid_input_returns_400_with_error(self):
        for name in ("longitude_min", "longitude_max", "min_price", "latitude_min", "latitude_max"):
            for bad in ("", "abc", "nan", "inf", "-inf"):
                with self.subTest(name=name, bad=bad):
                    response = self.search("rtree", **{name: bad})
                    self.assertEqual(response.status_code, 400)
                    self.assertIn(name, response.data["error"])

    def test_missing_parameter_and_unknown_algorithm(self):
        for params in ({}, {"algorithm": "pst"}, {**self.query, "algorithm": "quad"}):
            response = self.client.get(URL, params)
            self.assertEqual(response.status_code, 400)
            self.assertIn("error", response.data)

    def test_reversed_ranges_are_rejected(self):
        self.assertEqual(self.search("pst", longitude_min=79, longitude_max=78).status_code, 400)
        self.assertEqual(self.search("rtree", latitude_min=18, latitude_max=17).status_code, 400)

    def test_non_finite_stored_coordinate_is_skipped(self):
        make_property("Bad coordinate", 9_000_000, math.inf, 17.4)
        self.assertEqual(self.search("linear").data["result_count"], 2)

    def test_import_refuses_to_duplicate_existing_data(self):
        with self.assertRaises(CommandError):
            call_command("import_properties")
        self.assertEqual(Property.objects.count(), 3)


class ProductionSettingsTests(SimpleTestCase):
    def load(self, **env):
        clean = {k: v for k, v in os.environ.items() if k not in ("DEBUG", "SECRET_KEY")}
        return subprocess.run(
            [sys.executable, "-c", "import config.settings as s; print(s.DEBUG)"],
            cwd=Path(__file__).resolve().parents[1], env={**clean, **env},
            capture_output=True, text=True,
        )

    def test_secret_key_is_required_when_debug_is_off(self):
        self.assertNotEqual(self.load().returncode, 0)

    def test_debug_is_off_by_default(self):
        self.assertEqual(self.load(SECRET_KEY="x").stdout.strip(), "False")
