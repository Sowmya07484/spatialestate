from django.urls import path
from .views import PropertyListAPI, PropertySearchAPI

urlpatterns = [
    path("", PropertyListAPI.as_view(), name="property-list"),
    path("search/", PropertySearchAPI.as_view(), name="property-search"),
]