from django.contrib import admin
from .models import Vehicle, Booking


@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'brand',
        'category',
        'model_year',
        'price_per_day',
        'available'
    )

    list_filter = ('category', 'available')

    search_fields = ('name', 'brand', 'registration_number')


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = (
        'customer',
        'vehicle',
        'pickup_date',
        'return_date',
        'total_price',
        'status'
    )

    list_filter = ('status', 'pickup_date')

    search_fields = ('customer__username', 'vehicle__name')