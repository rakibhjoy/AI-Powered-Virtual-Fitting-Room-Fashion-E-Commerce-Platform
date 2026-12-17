from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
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

