from rest_framework import status
from rest_framework.generics import ListAPIView
from rest_framework.response import Response
from rest_framework.views import APIView

from algorithms.services.benchmark import benchmark
from algorithms.services.linear_search import linear_search
from algorithms.services.pst import PrioritySearchTree
from algorithms.services.rtree_search import RTreeSearch

from .models import Property
from .search import load_search_records, parse_iterations, parse_query
from .serializers import PropertySerializer


class PropertyListAPI(ListAPIView):
    queryset = Property.objects.all()
    serializer_class = PropertySerializer


class PropertySearchAPI(APIView):
    def get(self, request):
        algorithm = request.query_params.get("algorithm", "").strip().lower()
        try:
            query = parse_query(request.query_params, algorithm)
        except ValueError as error:
            return Response({"error": str(error)}, status=status.HTTP_400_BAD_REQUEST)

        records = load_search_records(require_latitude=algorithm == "rtree")
        if algorithm == "linear":
            result = linear_search(records, **query)
        elif algorithm == "pst":
            result = PrioritySearchTree(records).search(**query)
        else:
            # R-tree uses a spatial rectangle and does not apply min_price.
            result = RTreeSearch(records).search(
                query["longitude_min"], query["longitude_max"],
                query["latitude_min"], query["latitude_max"],
            )
        return Response(result)


class PropertyBenchmarkAPI(APIView):
    def get(self, request):
        try:
            query = parse_query(request.query_params, "rtree")
            iterations = parse_iterations(request.query_params)
        except ValueError as error:
            return Response({"error": str(error)}, status=status.HTTP_400_BAD_REQUEST)

        dataset_size = Property.objects.count()
        records = load_search_records()
        return Response(benchmark(records, query, iterations, dataset_size))
