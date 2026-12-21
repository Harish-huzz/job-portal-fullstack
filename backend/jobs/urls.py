
from django.urls import path
from .views import home, JobListCreateAPIView, JobDetailAPIView, JobUpdateDeleteAPIView, MyPostedJobsAPIView
urlpatterns = [
    path('', home, name='home'),
    path('api/', JobListCreateAPIView.as_view(), name='job-list-create'),
    path('api/<int:pk>/', JobDetailAPIView.as_view(), name='job-detail'),
    path('api/manage/<int:pk>/', JobUpdateDeleteAPIView.as_view(), name='job-manage'),
    path('api/my-jobs/', MyPostedJobsAPIView.as_view(), name='my-jobs'),
]
