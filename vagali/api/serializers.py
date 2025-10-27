# vagali/api/serializers.py

from rest_framework import serializers
# Importamos os modelos 'Usuario' e 'Demanda'
from ..models import Usuario, Demanda 


class DemandaSerializer(serializers.ModelSerializer):
    """
    Serializer para o Modelo Demanda.
    Usado para converter objetos Demanda em JSON e vice-versa.
    """
    # O campo cliente será serializado apenas como a chave primária (UUID)
    cliente = serializers.PrimaryKeyRelatedField(read_only=True)
    
    # Adicionamos a data_criacao, que é importante para ordenação e exibição
    data_criacao = serializers.DateTimeField(read_only=True)

    class Meta:
        model = Demanda
        # Incluímos todos os campos necessários para o frontend
        fields = [
            'id', 'cliente', 'titulo', 'subtitulo', 
            'categoria', 'descricao', 'orcamento', 
            'localizacao', 'status', 'data_criacao'
        ]
        
        # Fazemos o ID ser de leitura, pois ele é gerado automaticamente
        read_only_fields = ['id', 'data_criacao', 'cliente']


class UsuarioSerializer(serializers.ModelSerializer):
    """
    Serializer para o Modelo Usuario.
    Usado para Cadastro e exibição de dados do Perfil.
    """
    class Meta:
        model = Usuario
        fields = ['id', 'nome', 'email', 'telefone', 'cpf', 'password']
        extra_kwargs = {'password': {'write_only': True, 'min_length': 6}}
        
    def create(self, validated_data):
        # Sobrescrevemos o método create para usar o gerenciador customizado
        user = Usuario.objects.create_user(**validated_data)
        return user