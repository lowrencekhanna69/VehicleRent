from django.http import HttpResponse
from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.auth import login
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import UserCreationForm
from django.contrib import messages
from django.utils import timezone
from datetime import date

from .models import Vehicle, Booking
#HOME PAGE
def home(request):
    vehicles = Vehicle.objects.filter(available=True)

    return render(request, 'home.html', {
        'vehicles': vehicles
    })

# VEHICLE DETAILS
def vehicle_detail(request, id):
    vehicle = get_object_or_404(Vehicle, id=id, available=True)
    return render(request, 'vehicle_detail.html', {'vehicle': vehicle})


# CUSTOMER REGISTRATION
def register(request):
    if request.method == 'POST':
        form = UserCreationForm(request.POST)

        if form.is_valid():
            user = form.save()
            login(request, user)
            messages.success(request, "Registration successful!")
            return redirect('home')
    else:
        form = UserCreationForm()

    return render(request, 'register.html', {'form': form})


# BOOK VEHICLE
@login_required
def book_vehicle(request, id):
    vehicle = get_object_or_404(Vehicle, id=id, available=True)

    if request.method == 'POST':
        pickup = request.POST.get('pickup_date')
        return_date = request.POST.get('return_date')

        try:
            pickup_date = date.fromisoformat(pickup)
            end_date = date.fromisoformat(return_date)
        except (ValueError, TypeError):
            messages.error(request, "Invalid dates.")
            return redirect('vehicle_detail', id=id)

        if pickup_date < timezone.localdate():
            messages.error(request, "Pickup date cannot be in the past.")
            return redirect('vehicle_detail', id=id)

        if end_date <= pickup_date:
            messages.error(request, "Return date must be after pickup date.")
            return redirect('vehicle_detail', id=id)

        overlapping = Booking.objects.filter(
            vehicle=vehicle,
            status__in=['Pending', 'Confirmed'],
            pickup_date__lt=end_date,
            return_date__gt=pickup_date
        ).exists()

        if overlapping:
            messages.error(request, "Vehicle is already booked for these dates.")
            return redirect('vehicle_detail', id=id)

        days = (end_date - pickup_date).days
        total = days * vehicle.price_per_day

        Booking.objects.create(
            customer=request.user,
            vehicle=vehicle,
            pickup_date=pickup_date,
            return_date=end_date,
            total_price=total
        )

        messages.success(request, "Your booking request has been submitted!")
        return redirect('my_bookings')

    return redirect('vehicle_detail', id=id)


# MY BOOKINGS
@login_required
def my_bookings(request):
    bookings = Booking.objects.filter(
        customer=request.user
    ).select_related('vehicle').order_by('-created_at')

    return render(request, 'my_bookings.html', {'bookings': bookings})


# CANCEL BOOKING
@login_required
def cancel_booking(request, id):
    if request.method == 'POST':
        booking = get_object_or_404(
            Booking, id=id, customer=request.user
        )

        if booking.status == 'Pending':
            booking.status = 'Cancelled'
            booking.save()
            messages.success(request, "Booking cancelled successfully.")
        else:
            messages.error(request, "Only pending bookings can be cancelled.")

    return redirect('my_bookings')