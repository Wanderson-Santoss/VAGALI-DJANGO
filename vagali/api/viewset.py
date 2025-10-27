# Correção do seu ViewSet
from rest_framework import viewsets
from .api import serializers
from .models import Demanda # Importa o modelo Demanda

class DemandaViewSet(viewsets.ModelViewSet):
    # O serializer que criamos para o modelo Demanda
    serializer_class = serializers.DemandaSerializer 
    # O conjunto de dados que a API gerenciará
    queryset = Demanda.objects.all()