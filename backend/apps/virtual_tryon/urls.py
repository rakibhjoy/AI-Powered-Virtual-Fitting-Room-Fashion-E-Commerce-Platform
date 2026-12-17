from django.urls import path
from .views import TryOnSessionCreateView, TryOnSessionDetailView

urlpatterns = [
    path("session/", TryOnSessionCreateView.as_view(), name="tryon-session-create"),
    path("session/<uuid:session_id>/", TryOnSessionDetailView.as_view(), name="tryon-session-detail"),
]

