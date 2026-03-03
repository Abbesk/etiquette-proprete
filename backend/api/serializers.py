from rest_framework import serializers
import requests
from .models import *
from .utils import *
from django.utils import timezone
from django.shortcuts import get_object_or_404
from django.forms.models import model_to_dict
from datetime import datetime
from django.core.serializers.json import DjangoJSONEncoder
import json

class LogSerializer(serializers.ModelSerializer):
    class Meta:
        model = Log
        fields = '__all__'