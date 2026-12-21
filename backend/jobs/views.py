from django.shortcuts import render
from rest_framework import generics
from rest_framework.permissions import IsAuthenticatedOrReadOnly, IsAuthenticated

from .models import Job
from .serializers import JobSerializer
from django.shortcuts import render

def home(request):
    return render(request, 'home.html')

class JobListCreateAPIView(generics.ListCreateAPIView):

    queryset = Job.objects.filter(is_active=True)
    serializer_class = JobSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(employer=self.request.user)

class JobDetailAPIView(generics.RetrieveAPIView):

    queryset = Job.objects.filter(is_active=True)
    serializer_class = JobSerializer

class JobUpdateDeleteAPIView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = JobSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Job.objects.filter(employer=self.request.user)

class MyPostedJobsAPIView(generics.ListAPIView):
    serializer_class = JobSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Job.objects.filter(employer=self.request.user)