
import math

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.generics import ListAPIView

from .models import Property
from .serializers import PropertySerializer

from algorithms.services.linear_search import linear_search
from algorithms.services.rtree_search import RTreeSearch
from algorithms.services.pst import PrioritySearchTree


class PropertyListAPI(ListAPIView):
    queryset = Property.objects.all()
    serializer_class = PropertySerializer


ALGORITHMS = ("linear", "pst", "rtree")


def number_param(params, name):
    """Read a required, finite numeric query parameter."""
    raw = params.get(name, "").strip()
    if not raw:
        raise ValueError(f"{name} is required.")
    try:
        value = float(raw)
    except ValueError:
        raise ValueError(f"{name} must be a number.") from None
    if not math.isfinite(value):
        raise ValueError(f"{name} must be a finite number.")
    return value


def range_params(params, prefix):
    low = number_param(params, f"{prefix}_min")
    high = number_param(params, f"{prefix}_max")
    if low > high:
        raise ValueError(f"{prefix}_min cannot be greater than {prefix}_max.")
    return low, high


def finite_or_none(value):
    if value is None or not math.isfinite(value):
        return None
    return float(value)


class PropertySearchAPI(APIView):
    def get(self, request):
        params = request.query_params
        algorithm = params.get("algorithm", "").strip().lower()

        # Validate everything before touching the database.
        try:
            if algorithm not in ALGORITHMS:
                raise ValueError("Choose linear, pst or rtree.")
            longitude_min, longitude_max = range_params(params, "longitude")
            min_price = number_param(params, "min_price")
            if algorithm == "rtree":
                latitude_min, latitude_max = range_params(params, "latitude")
        except ValueError as error:
            return Response(
                {"error": str(error)},
                status=status.HTTP_400_BAD_REQUEST
            )

        records = []
        for prop in Property.objects.all().values():
            # PST and linear queries need longitude and price. R-tree also
            # needs latitude. Skip records that cannot satisfy the query.
            longitude = finite_or_none(prop["longitude"])
            latitude = finite_or_none(prop["latitude"])
            if longitude is None or (algorithm == "rtree" and latitude is None):
                continue

            records.append({
                **prop,
                "price": float(prop["price"]),
                "longitude": longitude,
                "latitude": latitude,
            })

        if algorithm == "linear":
            result = linear_search(
                records, longitude_min, longitude_max, min_price
            )
        elif algorithm == "pst":
            result = PrioritySearchTree(records).search(
                longitude_min, longitude_max, min_price
            )
        else:
            result = RTreeSearch(records).search(
                longitude_min, longitude_max,
                latitude_min, latitude_max
            )

        return Response(result)
