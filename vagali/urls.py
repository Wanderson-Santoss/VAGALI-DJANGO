# vagali/urls.py (Versão Corrigida - Foca em Templates)

from django.urls import path, include
from . import views

# As Views de API serão incluídas em uma rota separada no projeto/urls.py ou em api/urls.py
# O router e a API ViewSet serão movidos para um arquivo dedicado: api/urls.py

urlpatterns = [
    # Rotas para os templates HTML (Frontend)
    path('', views.index, name='index'),    # A página inicial (/)
    path('perfil/', views.perfil, name='perfil'), # A página de perfil
    
    # Adicione rotas de autenticação (mesmo que as views estejam vazias por enquanto)
    path('login/', views.user_login, name='login'),
    path('cadastro/', views.cadastro, name='cadastro'),
    path('logout/', views.user_logout, name='logout'),
    
    # Rota para incluir as URLs da API (próxima etapa)
    path('api/', include('vagali.api.urls')),
]