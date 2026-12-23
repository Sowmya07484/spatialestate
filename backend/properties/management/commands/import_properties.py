
import csv
from pathlib import Path
from decimal import Decimal
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from properties.models import Property


class Command(BaseCommand):
    help = "Import Hyderabad house price dataset"

    def add_arguments(self, parser):
        parser.add_argument(
            "--force", action="store_true",
            help="Import even if properties already exist (creates duplicates).",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        if Property.objects.exists() and not options["force"]:
            raise CommandError(
                "Properties already exist; importing again would duplicate them. "
                "Use --force to import anyway."
            )

        csv_path = (
            Path(__file__).resolve().parents[3]
            / "data" / "raw" / "Hyderbad_House_price.csv"
        )

        imported = 0

        with open(csv_path, "r", encoding="utf-8-sig", newline="") as file:
            reader = csv.DictReader(file)

            for row in reader:
                title = row["title"].strip()
                location = row["location"].strip()

                Property.objects.create(
                    title=f"{title} - {location}",
                    description=f"Building status: {row['building_status']}",
                    property_type=(
                        "Plot" if "Plot" in title else
                        "Villa" if "Villa" in title else
                        "Apartment" if "Apartment" in title else
                        "Independent House"
                    ),
                    price=Decimal(row["price(L)"]) * 100000,
                    latitude=None,
                    longitude=None,
                    city="Hyderabad",
                    address=location,
                    bedrooms=0,
                    bathrooms=0,
                    area_sqft=int(float(row["area_insqft"])),
                )
                imported += 1

        self.stdout.write(
            self.style.SUCCESS(f"Successfully imported {imported} properties!")
        )
