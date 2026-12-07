import csv
import time
from pathlib import Path

from django.core.management.base import BaseCommand
from geopy.geocoders import Nominatim
from properties.models import Property


class Command(BaseCommand):
    help = "Geocode missing Hyderabad property localities"

    def handle(self, *args, **options):
        output = (
            Path(__file__).resolve().parents[3]
            / "data" / "locality_coordinates.csv"
        )
        output.parent.mkdir(parents=True, exist_ok=True)

        # Load previously saved coordinates
        cache = {}
        if output.exists():
            with open(output, newline="", encoding="utf-8") as file:
                for row in csv.DictReader(file):
                    cache[row["locality"]] = (
                        float(row["latitude"]),
                        float(row["longitude"]),
                    )

        geolocator = Nominatim(
            user_agent="SpatialEstate_Hyderabad_Research_Project"
        )

        localities = list(
            Property.objects.filter(latitude__isnull=True)
            .values_list("address", flat=True)
            .distinct()
        )

        self.stdout.write(f"Localities to process: {len(localities)}")

        for locality in localities:
            if locality in cache:
                lat, lon = cache[locality]
                Property.objects.filter(
                    address=locality,
                    latitude__isnull=True
                ).update(latitude=lat, longitude=lon)
                continue

            queries = [
                f"{locality}, Hyderabad, Telangana, India",
                f"{locality}, Telangana, India",
            ]

            for query in queries:
                try:
                    location = geolocator.geocode(
                        query,
                        country_codes="in",
                        timeout=20
                    )

                    if location:
                        lat = float(location.latitude)
                        lon = float(location.longitude)

                        if 15.5 <= lat <= 20.0 and 76.5 <= lon <= 82.0:
                            cache[locality] = (lat, lon)

                            Property.objects.filter(
                                address=locality,
                                latitude__isnull=True
                            ).update(latitude=lat, longitude=lon)

                            self.stdout.write(
                                self.style.SUCCESS(f"Found: {locality}")
                            )
                            break

                except Exception as error:
                    self.stdout.write(f"Error: {locality} - {error}")

                time.sleep(1.2)

            else:
                self.stdout.write(f"Not found: {locality}")

        # Save the complete cache, including previous results
        with open(output, "w", newline="", encoding="utf-8") as file:
            writer = csv.writer(file)
            writer.writerow(["locality", "latitude", "longitude"])

            for locality, (lat, lon) in sorted(cache.items()):
                writer.writerow([locality, lat, lon])

        self.stdout.write(
            self.style.SUCCESS(
                f"Finished. Saved {len(cache)} locality coordinates."
            )
        )
