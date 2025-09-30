import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE','config.settings')
import django
django.setup()
from allauth.account.models import EmailAddress
from django.contrib.auth import get_user_model
User = get_user_model()
print('Last EmailAddress entries:')
for ea in EmailAddress.objects.order_by('-id')[:3]:
    print(ea.id, ea.email, 'verified=', ea.verified)
