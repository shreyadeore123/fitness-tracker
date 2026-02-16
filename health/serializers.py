from rest_framework import serializers
from .models import Goal, HealthMetric

class HealthMetricSerializer(serializers.ModelSerializer):
    class Meta:
        model = HealthMetric
        fields = "__all__"
        read_only_fields = ["user", "bmi"]

class GoalSerializer(serializers.ModelSerializer):
    progress = serializers.SerializerMethodField()

    class Meta:
        model = Goal
        fields = "__all__"

    def get_progress(self, obj):
        return round(obj.progress_percentage(), 2)

