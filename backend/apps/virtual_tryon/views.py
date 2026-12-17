from django.conf import settings
from django.shortcuts import get_object_or_404
import requests
from rest_framework import permissions, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import TryOnSession
from .serializers import TryOnSessionSerializer


class TryOnSessionCreateView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        qs = TryOnSession.objects.select_related("product").all()[:20]
        return Response(TryOnSessionSerializer(qs, many=True).data)

    def post(self, request):
        serializer = TryOnSessionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user if request.user and request.user.is_authenticated else None
        session = serializer.save(user=user)
        return Response(TryOnSessionSerializer(session).data, status=status.HTTP_201_CREATED)


class TryOnSessionDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def patch(self, request, session_id):
        session = get_object_or_404(TryOnSession, session_id=session_id)
        serializer = TryOnSessionSerializer(session, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class TryOnGenerateProxyView(APIView):
    """Non-blocking proxy that enqueues an async AI try-on job on the FastAPI microservice."""

    permission_classes = [permissions.AllowAny]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request):
        person_file = request.FILES.get("person_image")
        garment_file = request.FILES.get("garment_image")
        if not person_file or not garment_file:
            return Response(
                {"detail": "Both person_image and garment_image files are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            resp = requests.post(
                f"{settings.AI_SERVICE_URL}/ai/jobs/generate/",
                files={
                    "person_image": (person_file.name, person_file.read(), person_file.content_type or "image/jpeg"),
                    "garment_image": (garment_file.name, garment_file.read(), garment_file.content_type or "image/png"),
                },
                data={
                    "garment_category": request.data.get("garment_category", "tshirts"),
                    "landmarks_json": request.data.get("landmarks_json", ""),
                    "body_profile_id": request.data.get("body_profile_id", ""),
                },
                timeout=15,
            )
            return Response(resp.json(), status=resp.status_code)
        except Exception as exc:
            return Response({"detail": f"AI service unavailable: {exc}"}, status=status.HTTP_502_BAD_GATEWAY)


class TryOnJobStatusProxyView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, job_id):
        try:
            resp = requests.get(f"{settings.AI_SERVICE_URL}/ai/jobs/status/{job_id}/", timeout=10)
            return Response(resp.json(), status=resp.status_code)
        except Exception as exc:
            return Response({"detail": f"AI service unavailable: {exc}"}, status=status.HTTP_502_BAD_GATEWAY)


class TryOnJobResultProxyView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, job_id):
        try:
            resp = requests.get(f"{settings.AI_SERVICE_URL}/ai/jobs/result/{job_id}/", timeout=15)
            return Response(resp.json(), status=resp.status_code)
        except Exception as exc:
            return Response({"detail": f"AI service unavailable: {exc}"}, status=status.HTTP_502_BAD_GATEWAY)
