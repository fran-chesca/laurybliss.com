import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE','config.settings')
import django
django.setup()
from allauth.account.models import EmailAddress
from django.contrib.auth import get_user_model
User = get_user_model()
print('EmailAddress count:', EmailAddress.objects.count())
for ea in EmailAddress.objects.order_by('-id')[:5]:
    print(ea.id, ea.user_id, ea.email, 'verified=', ea.verified)
