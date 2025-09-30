import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE','config.settings')
import django
django.setup()
from django.conf import settings
print(settings.EMAIL_HOST, settings.EMAIL_PORT, settings.EMAIL_USE_TLS)
print('USER:', settings.EMAIL_HOST_USER)
print('PASS set:', bool(settings.EMAIL_HOST_PASSWORD))
