from django.urls import path
from .views import HealthListCreateView, HealthTrendsView

urlpatterns = [
    path('', HealthListCreateView.as_view(), name='health-list-create'),
    path('trends/', HealthTrendsView.as_view(), name='health-trends'),
]
