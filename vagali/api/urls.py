# vagali/api/urls.py

from rest_framework.routers import DefaultRouter
from django.urls import path, include

# 🚨 CORREÇÃO AQUI: Importa 'views' do diretório pai (vagali)
from .. import views as api_views 

# Crie o roteador
router = DefaultRouter()

# Registre sua ViewSet usando o alias 'api_views'
router.register(r'demandas', api_views.DemandaViewSet, basename='demanda')

urlpatterns = [
    # Inclui todas as rotas geradas pelo router (CRUD de /api/demandas/)
    path('', include(router.urls)),
]