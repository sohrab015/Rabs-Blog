from django.urls import path

from .api_views import (
    CurrentUserAPIView,
    LoginAPIView,
    LogoutAPIView,
    PostDetailAPIView,
    PostListCreateAPIView,
    RegistrationAPIView,
)

urlpatterns = [
    path('posts/', PostListCreateAPIView.as_view(), name='api-post-list'),
    path('posts/<int:pk>/', PostDetailAPIView.as_view(), name='api-post-detail'),
    path('auth/register/', RegistrationAPIView.as_view(), name='api-register'),
    path('auth/login/', LoginAPIView.as_view(), name='api-login'),
    path('auth/logout/', LogoutAPIView.as_view(), name='api-logout'),
    path('auth/me/', CurrentUserAPIView.as_view(), name='api-current-user'),
]
