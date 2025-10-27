# projeto/urls.py

from django.contrib import admin
from django.urls import path, include # Adicione 'include'
from django.conf import settings
from django.conf.urls.static import static # Para arquivos de mídia (se houver)

urlpatterns = [
    # 1. Rota para o seu aplicativo 'vagali'
    path('', include('vagali.urls')), # O path vazio ('') roteia a raiz para o vagali
    
    # 2. Rota de administração
    path('admin/', admin.site.urls),
]

# Configuração para servir arquivos de mídia durante o desenvolvimento (Se você tiver fotos/imagens)
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)