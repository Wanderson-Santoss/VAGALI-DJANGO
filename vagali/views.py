# vagali/views.py (COMPLETO E ATUALIZADO)

from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from django.contrib.auth import authenticate, login, logout # 🚨 NOVOS IMPORTS DE AUTENTICAÇÃO
from django.contrib.auth.decorators import login_required # Para proteger views
from django.views.decorators.http import require_http_methods

# 🚨 IMPORTAR FORMULÁRIO CUSTOMIZADO
from .forms import UsuarioCreationForm 

# Importações do DRF
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

# Importar o Model e o Serializer
from .models import Demanda 
from .api.serializers import DemandaSerializer

# =================================================================
# 1. VIEWS DE TEMPLATE (HTML)
# =================================================================

def index(request):
    """Renderiza a página inicial (index.html)."""
    return render(request, 'vagali/index.html')

@login_required # Protege a view: só logado acessa
def perfil(request):
    """Renderiza a página de perfil (perfil.html)."""
    return render(request, 'vagali/perfil.html')

# =================================================================
# 2. VIEWS DE AUTENTICAÇÃO (LOGIN/CADASTRO/LOGOUT)
# =================================================================

def cadastro(request):
    """
    Renderiza o formulário de cadastro (GET) ou processa a submissão (POST).
    """
    if request.method == 'POST':
        # Passa os dados do POST para o formulário customizado
        form = UsuarioCreationForm(request.POST) 
        
        if form.is_valid():
            user = form.save()
            # login(request, user) # Opcional: logar imediatamente
            messages.success(request, 'Cadastro realizado com sucesso! Faça login para continuar.')
            return redirect('login')  # Redireciona para a URL nomeada 'login'
        else:
             # Se der erro, o formulário é devolvido com 'form' para exibir os erros no HTML
             pass 
    else:
        # Se for GET, cria um formulário vazio
        form = UsuarioCreationForm() 
        
    # Renderiza o template, passando o formulário para exibição de campos/erros
    return render(request, 'vagali/cadastro.html', {'form': form}) 

def user_login(request):
    """
    Processa a submissão do formulário de login (POST).
    """
    if request.method == 'POST':
        # Captura os dados diretamente do POST
        # ATENÇÃO: O Django usa 'username' e 'password' no authenticate
        # Se o seu login é por email, a lógica deve ser diferente ou você deve
        # garantir que o 'username' no HTML seja o campo de email.
        
        username_value = request.POST.get('username') # Assumindo que você usa o campo email no seu login.html
        password = request.POST.get('password')

        # Tenta autenticar (usa o username padrão ou campo de login customizado)
        # Vamos assumir por hora que seu modelo Usuario está configurado para 
        # usar email para login (ou que você está passando o valor correto para 'username')
        user = authenticate(request, username=username_value, password=password)

        if user is not None:
            login(request, user) # Inicia a sessão
            messages.success(request, f"Bem-vindo(a)!, {user.nome}")
            return redirect('index') 
        else:
            messages.error(request, "E-mail ou senha inválidos. Tente novamente.")
            
    # Se for GET ou POST falho, mostra o formulário de login
    return render(request, 'vagali/login.html') 

def user_logout(request):
    """
    Encerra a sessão do usuário.
    """
    logout(request)
    messages.info(request, "Você saiu da sua conta.")
    return redirect('index') # Redireciona para a URL nomeada 'index'

# =================================================================
# 3. VIEWS DE API (DJANGO REST FRAMEWORK)
# =================================================================

class DemandaViewSet(viewsets.ModelViewSet):
    """
    ViewSet que lida com as operações CRUD (POST/PUT/DELETE) para Demandas.
    """
    queryset = Demanda.objects.all()
    serializer_class = DemandaSerializer
    # permissions_classes = [permissions.IsAuthenticatedOrReadOnly] 

    @action(detail=False, methods=['get'])
    def minhas_demandas(self, request):
        """
        Action customizada para retornar apenas as demandas do usuário logado.
        """
        if not request.user.is_authenticated:
            # Rejeita requisições de usuários não logados
            return Response({'detail': 'Autenticação necessária.'}, status=status.HTTP_401_UNAUTHORIZED)
        
        # 🚨 FILTRAGEM CORRETA: Apenas demandas onde o campo 'cliente' é o usuário logado
        demandas = Demanda.objects.filter(cliente=request.user)
        
        serializer = self.get_serializer(demandas, many=True)
        return Response(serializer.data)