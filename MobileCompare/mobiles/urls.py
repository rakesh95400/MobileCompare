from django.urls import path
from . import views

urlpatterns = [
    path('search/', views.test_search, name='test_search'),
]