import json

from django.core.management.base import BaseCommand, CommandError

from algorithms.services.benchmark import benchmark
from properties.models import Property
from properties.search import load_search_records, parse_iterations, parse_query


class Command(BaseCommand):
    help = "Benchmark search workloads against the current property database."

    def add_arguments(self, parser):
        for name in ("longitude-min", "longitude-max", "latitude-min", "latitude-max", "min-price"):
            parser.add_argument(f"--{name}", required=True)
        parser.add_argument("--iterations", default="7")

    def handle(self, *args, **options):
        try:
            query = parse_query(options, "rtree")
            iterations = parse_iterations(options)
        except ValueError as error:
            raise CommandError(str(error)) from error
        dataset_size = Property.objects.count()
        result = benchmark(load_search_records(), query, iterations, dataset_size)
        self.stdout.write(json.dumps(result, indent=2))
