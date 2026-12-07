
from django.db import models


class Property(models.Model):

    PROPERTY_TYPES = [
        ("Apartment", "Apartment"),
        ("Villa", "Villa"),
        ("Independent House", "Independent House"),
        ("Plot", "Plot"),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)

    property_type = models.CharField(
        max_length=50,
        choices=PROPERTY_TYPES
    )

    price = models.DecimalField(max_digits=15, decimal_places=2)

    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)

    city = models.CharField(max_length=100)
    address = models.TextField()

    bedrooms = models.PositiveIntegerField(default=0)
    bathrooms = models.PositiveIntegerField(default=0)
    area_sqft = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

    class Meta:
        ordering = ["-created_at"]

