from rest_framework import serializers

from vagali import models


class VagaliSerializers(serializers.ModelSerializer):
    class Meta:
        model = models.Vagali
        fields = '__all__'