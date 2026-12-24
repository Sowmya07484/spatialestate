from django.urls import path
from .views import PropertyBenchmarkAPI, PropertyListAPI, PropertySearchAPI

urlpatterns = [
    path("", PropertyListAPI.as_view(), name="property-list"),
    path("search/", PropertySearchAPI.as_view(), name="property-search"),
    path("benchmark/", PropertyBenchmarkAPI.as_view(), name="property-benchmark"),
]
