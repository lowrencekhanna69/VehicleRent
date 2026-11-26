from django.db import models
from django.contrib.auth.models import User


class Vehicle(models.Model):

    CATEGORY_CHOICES = [
        ('Car', 'Car'),
        ('Bike', 'Bike'),
        ('SUV', 'SUV'),
        ('Scooter', 'Scooter'),
    ]

    name = models.CharField(max_length=100)

    category = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES
    )

    brand = models.CharField(max_length=100)

    model_year = models.IntegerField()

    registration_number = models.CharField(
        max_length=30,
        unique=True
    )

    price_per_day = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    image_url = models.URLField(blank=True)

    description = models.TextField()

    available = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class Booking(models.Model):

    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Confirmed', 'Confirmed'),
        ('Cancelled', 'Cancelled'),
        ('Rejected', 'Rejected'),
    ]

    customer = models.ForeignKey(
        User,
        on_delete=models.CASCADE
    )

    vehicle = models.ForeignKey(
        Vehicle,
        on_delete=models.PROTECT
    )

    pickup_date = models.DateField()

    return_date = models.DateField()

    total_price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Pending'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.customer.username} - {self.vehicle.name}"