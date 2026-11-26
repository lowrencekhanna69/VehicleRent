from django.urls import path
from django.contrib import admin
from django.contrib.auth import views as auth_views
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('vehicle/<int:id>/', views.vehicle_detail, name='vehicle_detail'),
    path('vehicle/<int:id>/book/', views.book_vehicle, name='book_vehicle'),
    path('register/', views.register, name='register'),
    path('login/', auth_views.LoginView.as_view(template_name='login.html'), name='login'),
    path('logout/', auth_views.LogoutView.as_view(), name='logout'),
    path('my-bookings/', views.my_bookings, name='my_bookings'),
    path('cancel-booking/<int:id>/', views.cancel_booking, name='cancel_booking'),
]