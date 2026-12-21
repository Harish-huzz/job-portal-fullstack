
from rest_framework import serializers
from .models import Application


class ApplicationSerializer(serializers.ModelSerializer):
    applicant_username = serializers.CharField(
        source='applicant.username',
        read_only=True
    )

    applicant_email = serializers.EmailField(
        source='applicant.email',
        read_only=True
    )

    job_title = serializers.CharField(
        source='job.title',
        read_only=True
    )

    company_name = serializers.CharField(
        source='job.company_name',
        read_only=True
    )

    class Meta:
        model = Application
        fields = '__all__'
        read_only_fields = ['applicant', 'status', 'applied_at']


class ApplicationStatusSerializer(serializers.ModelSerializer):

    class Meta:
        model = Application
        fields = ['status']
