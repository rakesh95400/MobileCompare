from django.contrib import admin
from django.urls import path, include
from mobiles.views import home

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('mobiles.urls')),
    path('', home, name='home'),
]