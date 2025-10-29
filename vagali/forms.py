# vagali/forms.py

from django.contrib.auth.forms import UserCreationForm, UsernameField
from django import forms
from .models import Usuario # Importa o seu modelo de usuário customizado

class UsuarioCreationForm(UserCreationForm):
    """
    Formulário customizado para o modelo Usuario.
    Ele herda a lógica de password/password2 e validação de AbstractUser.
    """
    
    # 🚨 Definimos os campos extras que não estão no AbstractUser padrão 
    # para que eles apareçam no form e sejam passados no POST
    nome = forms.CharField(max_length=100, required=True, label='Nome Completo')
    cpf = forms.CharField(max_length=11, required=True, label='CPF')
    telefone = forms.CharField(max_length=11, required=True, label='Telefone')

    class Meta(UserCreationForm.Meta):
        model = Usuario
        # 🚨 CAMPO CRÍTICO: Não incluímos 'username' porque ele foi removido.
        # Incluímos 'email' (USERNAME_FIELD) e os campos extras OBRIGATÓRIOS.
        # 'password' e 'password2' são gerenciados pela herança do UserCreationForm.
        fields = ('email', 'nome', 'cpf', 'telefone') 
        
    def save(self, commit=True):
        """
        Sobrescreve o save para garantir que o CustomUserManager seja chamado corretamente
        e que os campos extras sejam atribuídos antes de salvar.
        """
        # UserCreationForm.save() chama o create_user do Manager com os dados limpos.
        user = super().save(commit=False)
        
        # 🚨 Atribui os campos extras ao objeto user antes de salvar
        # O AbstractUser não tem 'nome', 'cpf', 'telefone' no padrão, então precisamos atribuir.
        user.nome = self.cleaned_data.get('nome')
        user.cpf = self.cleaned_data.get('cpf')
        user.telefone = self.cleaned_data.get('telefone')
        
        if commit:
            user.save()
        return user