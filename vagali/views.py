# vagali/views.py

from django.shortcuts import render, get_object_or_404
# Importações do DRF
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

# Importar o Model e o Serializer (Assumindo que estão em vagali/models.py e vagali/api/serializers.py)
# Estes imports são necessários para a classe DemandaViewSet abaixo
from .models import Demanda 
from .api.serializers import DemandaSerializer

# =================================================================
# 1. VIEWS DE TEMPLATE (HTML) - Com caminhos corrigidos (vagali/index.html)
# =================================================================

def index(request):
    """Renderiza a página inicial (index.html)."""
    # Caminho corrigido para sua estrutura vagali/templates/vagali/index.html
    return render(request, 'vagali/index.html')

def perfil(request):
    """Renderiza a página de perfil (perfil.html)."""
    # Caminho corrigido para sua estrutura vagali/templates/vagali/perfil.html
    return render(request, 'vagali/perfil.html')

def user_login(request):
    """Renderiza a página de login."""
    # Caminho corrigido para sua estrutura vagali/templates/vagali/login.html
    # NOTA: A lógica real de login precisa ser implementada aqui
    return render(request, 'vagali/login.html') 

def cadastro(request):
    """Renderiza a página de cadastro."""
    # Caminho corrigido para sua estrutura vagali/templates/vagali/cadastro.html
    # NOTA: A lógica real de cadastro precisa ser implementada aqui
    return render(request, 'vagali/cadastro.html') 

def user_logout(request):
    """Lógica e redirecionamento de logout."""
    # NOTA: A lógica de logout real precisa ser implementada aqui
    return render(request, 'vagali/index.html') # Redireciona para a página inicial após logout (por exemplo)

# =================================================================
# 2. VIEWS DE API (DJANGO REST FRAMEWORK) - Para o scripts.js e api-cards.js
# =================================================================

class DemandaViewSet(viewsets.ModelViewSet):
    """
    ViewSet que lida com as operações CRUD (POST/PUT/DELETE) para Demandas.
    Rota base: /api/demandas/
    """
    queryset = Demanda.objects.all()
    serializer_class = DemandaSerializer
    
    # Você pode adicionar permissões de autenticação aqui, se necessário
    # permissions_classes = [permissions.IsAuthenticatedOrReadOnly] 

    @action(detail=False, methods=['get'])
    def minhas_demandas(self, request):
        """
        Action customizada para retornar apenas as demandas do usuário logado.
        Rota: /api/demandas/minhas_demandas/
        """
        # Exemplo Simples: Retorna todas as demandas para fins de teste
        demandas = self.queryset.all()
        
        # A lógica correta seria:
        # if request.user.is_authenticated:
        #     demandas = Demanda.objects.filter(cliente=request.user)
        # else:
        #     return Response({'detail': 'Autenticação necessária.'}, status=status.HTTP_401_UNAUTHORIZED)
        
        serializer = self.get_serializer(demandas, many=True)
        return Response(serializer.data)