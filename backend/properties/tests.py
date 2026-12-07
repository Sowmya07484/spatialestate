from rest_framework.test import APITestCase

from .models import Property


class PropertySearchCoordinateTests(APITestCase):
    def setUp(self):
        self.complete = Property.objects.create(
            title="Mapped apartment",
            property_type="Apartment",
            price=6_000_000,
            longitude=78.45,
            latitude=17.40,
            city="Hyderabad",
            address="Central Hyderabad",
        )
        self.longitude_only = Property.objects.create(
            title="Longitude only apartment",
            property_type="Apartment",
            price=7_000_000,
            longitude=78.46,
            latitude=None,
            city="Hyderabad",
            address="Hyderabad",
        )
        self.unlocated = Property.objects.create(
            title="Unlocated apartment",
            property_type="Apartment",
            price=8_000_000,
            longitude=None,
            latitude=None,
            city="Hyderabad",
            address="Hyderabad",
        )
        self.query = {
            "longitude_min": 78.3,
            "longitude_max": 78.6,
            "latitude_min": 17.2,
            "latitude_max": 17.6,
            "min_price": 5_000_000,
        }

    def test_linear_and_pst_accept_longitude_only_records(self):
        for algorithm in ("linear", "pst"):
            with self.subTest(algorithm=algorithm):
                response = self.client.get(
                    "/api/properties/search/",
                    {**self.query, "algorithm": algorithm},
                )

                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.data["result_count"], 2)
                result_ids = {item["id"] for item in response.data["results"]}
                self.assertEqual(
                    result_ids, {self.complete.id, self.longitude_only.id}
                )

    def test_rtree_skips_records_without_both_coordinates(self):
        response = self.client.get(
            "/api/properties/search/",
            {**self.query, "algorithm": "rtree"},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["result_count"], 1)
        self.assertEqual(response.data["results"][0]["id"], self.complete.id)
