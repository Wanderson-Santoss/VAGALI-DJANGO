from rest_framework import viewsets

from vagali.api import serializers

from vagali import models

class VagaliViewset(viewsets.ModelViewSet):
    serializer_class = serializers.VagaliSerializers
    queryset = models.Vagali.objects.all()