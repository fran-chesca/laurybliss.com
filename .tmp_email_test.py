import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
import django
django.setup()
from django.core.mail import send_mail
from django.conf import settings
print('EMAIL_HOST_USER:', settings.EMAIL_HOST_USER)
print('DEFAULT_FROM_EMAIL:', settings.DEFAULT_FROM_EMAIL)
print('EMAIL_HOST:', settings.EMAIL_HOST)
try:
    n = send_mail('Laurybliss test', 'Email backend SMTP is active.', settings.DEFAULT_FROM_EMAIL, [settings.ADMIN_EMAIL], fail_silently=False)
    print('SENT:', n)
except Exception as e:
    print('ERROR:', e)
