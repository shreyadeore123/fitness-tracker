from django.urls import path

from .views import WorkoutListCreateView, WorkoutProgressView, WorkoutSummaryView


urlpatterns = [
    # /api/workouts/
    path("", WorkoutListCreateView.as_view(), name="workout-list"),
    # /api/workouts/summary/
    path("summary/", WorkoutSummaryView.as_view(), name="workout-summary"),
    # /api/workouts/progress/
    path("progress/", WorkoutProgressView.as_view(), name="workout-progress"),
]