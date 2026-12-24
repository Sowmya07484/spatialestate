import io
import json

from django.core.management import call_command
from rest_framework.test import APITestCase

from .models import Property
from .search import load_search_records


class BenchmarkTests(APITestCase):
    def setUp(self):
        for title, longitude, latitude, price in (
            ("Both", 78.45, 17.4, 6_000_000),
            ("Longitude only", 78.46, None, 7_000_000),
            ("Below price", 78.47, 17.45, 1_000_000),
            ("Invalid longitude", 181, 17.4, 8_000_000),
        ):
            Property.objects.create(
                title=title, longitude=longitude, latitude=latitude,
                price=price, property_type="Apartment", city="Hyderabad",
                address="Hyderabad",
            )
        self.query = {
            "longitude_min": "78.3", "longitude_max": "78.6",
            "latitude_min": "17.2", "latitude_max": "17.6",
            "min_price": "5000000", "iterations": "3",
        }

    def test_benchmark_reports_separate_workloads_and_samples(self):
        response = self.client.get("/api/properties/benchmark/", self.query)
        self.assertEqual(response.status_code, 200)
        data = response.data
        self.assertEqual(data["dataset_size"], 4)
        self.assertEqual(data["longitude_eligible"], 3)
        self.assertEqual(data["spatial_eligible"], 2)
        self.assertTrue(data["linear_pst_same_results"])
        self.assertFalse(data["memory"]["measured"])
        measurements = data["measurements"]
        for name in ("linear", "pst", "rtree"):
            self.assertEqual(len(measurements[name]["execution_samples_ms"]), 3)
            self.assertGreaterEqual(measurements[name]["median_execution_ms"], 0)
        self.assertEqual(measurements["linear"]["result_count"], 2)
        self.assertEqual(measurements["pst"]["result_count"], 2)
        self.assertEqual(measurements["rtree"]["result_count"], 2)
        self.assertEqual(measurements["rtree"]["workload"], "longitude_latitude")
        self.assertIsNone(measurements["linear"]["index_construction_ms"])
        self.assertIsNotNone(measurements["pst"]["nodes_visited"])
        self.assertIsNotNone(measurements["rtree"]["records_examined"])

    def test_invalid_benchmark_is_rejected_before_database_access(self):
        for change in (
            {"iterations": "0"}, {"iterations": "31"}, {"iterations": "1.5"},
            {"latitude_min": "nan"}, {"longitude_max": "1"}, {"min_price": "inf"},
        ):
            with self.subTest(change=change), self.assertNumQueries(0):
                response = self.client.get("/api/properties/benchmark/", {**self.query, **change})
                self.assertEqual(response.status_code, 400)
                self.assertIn("error", response.data)

    def test_command_outputs_json(self):
        output = io.StringIO()
        call_command(
            "benchmark_properties", stdout=output, **self.query,
        )
        result = json.loads(output.getvalue())
        self.assertEqual(result["iterations"], 3)
        self.assertTrue(result["linear_pst_same_results"])

    def test_loader_filters_invalid_coordinates_in_one_query(self):
        with self.assertNumQueries(1):
            records = load_search_records(require_latitude=True)
        self.assertEqual(len(records), 2)

    def test_empty_dataset_benchmark(self):
        Property.objects.all().delete()
        response = self.client.get("/api/properties/benchmark/", self.query)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["dataset_size"], 0)
        self.assertTrue(response.data["linear_pst_same_results"])
        for measurement in response.data["measurements"].values():
            self.assertEqual(measurement["result_count"], 0)

    def test_frontend_list_and_search_response_fields(self):
        listing = self.client.get("/api/properties/")
        self.assertEqual(listing.status_code, 200)
        self.assertTrue(
            {"id", "title", "property_type", "price", "latitude", "longitude", "area_sqft"}
            <= listing.data[0].keys()
        )
        for algorithm in ("linear", "pst", "rtree"):
            response = self.client.get(
                "/api/properties/search/", {**self.query, "algorithm": algorithm}
            )
            self.assertEqual(response.status_code, 200)
            self.assertTrue(
                {"algorithm", "results", "result_count", "execution_time_ms"}
                <= response.data.keys()
            )
            self.assertEqual(len(response.data["results"]), response.data["result_count"])
