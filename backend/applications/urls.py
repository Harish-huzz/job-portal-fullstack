from django.urls import path
from .views import (
    ApplicationCreateAPIView,
    MyApplicationsAPIView,
    EmployerApplicationsAPIView,
    ApplicationStatusUpdateAPIView
)

urlpatterns = [
    path('apply/', ApplicationCreateAPIView.as_view(), name='apply-job'),
    path('my-applications/', MyApplicationsAPIView.as_view(), name='my-applications'),
    path('employer-applications/', EmployerApplicationsAPIView.as_view(), name='employer-applications'),
    path('update-status/<int:pk>/', ApplicationStatusUpdateAPIView.as_view(), name='update-status'),
]