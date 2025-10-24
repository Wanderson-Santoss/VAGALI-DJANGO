# vagali/models.py

from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models
from uuid import uuid4 
from django.core.validators import RegexValidator, MinLengthValidator
from django.conf import settings 
from django.utils import timezone 


# ==============================================================================
# 1. GERENCIADOR DE USUÁRIOS CUSTOMIZADO (SOLUÇÃO FINAL PARA O ERRO 'USERNAME')
# ==============================================================================
class CustomUserManager(BaseUserManager):
    """
    Gerenciador de usuários customizado onde o email é o identificador único
    para login.
    """
    def create_user(self, email, password, **extra_fields):
        if not email:
            raise ValueError(('O Email deve ser configurado'))
        email = self.normalize_email(email)
        
        # O AbstractUser requer que o username seja passado, mas seu modelo o remove.
        # Definimos como None por precaução e o removemos antes de criar o objeto.
        extra_fields.setdefault('username', None) 
        
        # --- CORREÇÃO CRÍTICA: Remove o argumento 'username' antes de criar o objeto Usuario ---
        if 'username' in extra_fields:
            del extra_fields['username'] 
        # --------------------------------------------------------------------------------------
        
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')
        
        # Chama o método create_user que já trata a remoção do 'username'
        return self.create_user(email, password, **extra_fields)


# ==============================================================================
# 2. MODELO DO BANCO DE DADOS (Usuários)
# ==============================================================================
class Usuario(AbstractUser):

    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)

    nome = models.CharField(max_length=100)

    # Email é obrigatório e único, usado para login
    email = models.EmailField(unique=True)
    
    # Remove o campo padrão 'username' do AbstractUser
    username = None 

    telefone = models.CharField(
        max_length=11, 
        validators=[RegexValidator(regex=r'^\d{10,11}$', message='O telefone deve conter entre 10 e 11 dígitos')]
    )
    
    cpf = models.CharField(
        unique=True,
        max_length=11,
        validators=[RegexValidator(r'^\d{11}$', 'CPF deve ter 11 números.')]
    )
    
    # LINHA CRÍTICA: Atribui o gerenciador customizado ao modelo
    objects = CustomUserManager() 
    
    # Define o email como campo de login principal
    USERNAME_FIELD = 'email' 
    # Campos obrigatórios ao criar um superusuário (além do USERNAME_FIELD e password)
    REQUIRED_FIELDS = ['nome', 'cpf', 'telefone'] 

    def __str__(self):
        return self.email


# ==============================================================================
# 3. MODELO DO BANCO DE DADOS (Demanda)
# ==============================================================================
class Demanda(models.Model):
    
    # Vínculo com o usuário que criou a demanda
    cliente = models.ForeignKey(
        settings.AUTH_USER_MODEL,  
        on_delete=models.CASCADE,  
        related_name='demandas'   
    ) 
    
    titulo = models.CharField(max_length=120)
    subtitulo = models.CharField(max_length=120, blank=True, null=True) 
    categoria = models.CharField(max_length=80)
    descricao = models.TextField()
    
    orcamento = models.DecimalField(max_digits=10, decimal_places=2) 
    
    localizacao = models.CharField(max_length=100)
    status = models.CharField(max_length=20, default='Aberta')
    
    data_criacao = models.DateTimeField(default=timezone.now) 

    class Meta:
        verbose_name = "Demanda"
        verbose_name_plural = "Demandas"
        ordering = ['-data_criacao'] 

    def __str__(self):
        return f"{self.titulo} ({self.cliente.email})" 
        
    def to_dict(self):
        # ... (seu método to_dict - omitido para brevidade)
        pass