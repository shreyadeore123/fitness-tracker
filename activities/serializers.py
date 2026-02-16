from rest_framework import serializers
from .models import DailyActivity

class DailyActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyActivity
        fields = "__all__"
        read_only_fields = ["user"]
