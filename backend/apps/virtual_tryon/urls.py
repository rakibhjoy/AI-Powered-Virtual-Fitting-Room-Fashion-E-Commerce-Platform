from django.urls import path
from .views import (
    TryOnGenerateProxyView,
    TryOnJobResultProxyView,
    TryOnJobStatusProxyView,
    TryOnSessionCreateView,
    TryOnSessionDetailView,
)

urlpatterns = [
    path("session/", TryOnSessionCreateView.as_view(), name="tryon-session-create"),
    path("create-session/", TryOnSessionCreateView.as_view(), name="tryon-create-session-alias"),
    path("session/<uuid:session_id>/", TryOnSessionDetailView.as_view(), name="tryon-session-detail"),
    path("generate/", TryOnGenerateProxyView.as_view(), name="tryon-generate-job"),
    path("status/<uuid:job_id>/", TryOnJobStatusProxyView.as_view(), name="tryon-job-status"),
    path("result/<uuid:job_id>/", TryOnJobResultProxyView.as_view(), name="tryon-job-result"),
]
