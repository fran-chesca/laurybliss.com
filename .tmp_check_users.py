import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE','config.settings')
import django
django.setup()
from django.contrib.auth import get_user_model
User = get_user_model()
print('COUNT', User.objects.count())
print('LAST5', [(u.id,u.username) for u in User.objects.order_by('-id')[:5]])
