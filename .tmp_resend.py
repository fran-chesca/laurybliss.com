import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE','config.settings')
import django
django.setup()
from django.test import RequestFactory
from django.contrib.sites.models import Site
from allauth.account.models import EmailAddress, EmailConfirmation

rf = RequestFactory()
req = rf.get('/')
# Simulate a host for building absolute URLs
req.META['HTTP_HOST'] = 'localhost:8000'

for ea in EmailAddress.objects.order_by('-id')[:2]:
    print('resend for', ea.email)
    ec = EmailConfirmation.create(ea)
    try:
        ec.send(request=req, signup=True)
        print('sent OK')
    except Exception as e:
        print('send ERROR:', e)
