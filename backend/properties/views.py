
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


class PropertySearchAPI(APIView):
    def get(self, request):
        try:
            algorithm = request.query_params.get("algorithm", "").lower()

            longitude_min = float(request.query_params["longitude_min"])
            longitude_max = float(request.query_params["longitude_max"])
            min_price = float(request.query_params["min_price"])

            if longitude_min > longitude_max:
                raise ValueError("Invalid longitude range")

            properties = list(Property.objects.all().values())

            records = []
            for prop in properties:
                # PST and linear queries need longitude and price. R-tree also
                # needs latitude. Ignore records that cannot satisfy the
                # selected query instead of failing the entire request on null
                # coordinates.
                if prop["longitude"] is None:
                    continue
                if algorithm == "rtree" and prop["latitude"] is None:
                    continue

                records.append({
                    **prop,
                    "price": float(prop["price"]),
                    "longitude": float(prop["longitude"]),
                    "latitude": (
                        float(prop["latitude"])
                        if prop["latitude"] is not None else None
                    ),
                })

            if algorithm == "linear":
                result = linear_search(
                    records, longitude_min, longitude_max, min_price
                )

            elif algorithm == "pst":
                tree = PrioritySearchTree(records)
                result = tree.search(
                    longitude_min, longitude_max, min_price
                )

            elif algorithm == "rtree":
                latitude_min = float(request.query_params["latitude_min"])
                latitude_max = float(request.query_params["latitude_max"])

                tree = RTreeSearch(records)
                result = tree.search(
                    longitude_min, longitude_max,
                    latitude_min, latitude_max
                )

            else:
                return Response(
                    {"error": "Choose linear, pst or rtree."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            return Response(result)

        except (KeyError, TypeError, ValueError) as error:
            return Response(
                {"error": str(error)},
                status=status.HTTP_400_BAD_REQUEST
            )
