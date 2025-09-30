import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
import django
django.setup()
import allauth.account.forms as f
print('Has SignupForm:', hasattr(f,'SignupForm'))
SF = f.SignupForm
print('SignupForm attrs has save?', hasattr(SF,'save'))
print('SignupForm has try_save?', hasattr(SF,'try_save'))
print('MRO:', [c.__name__ for c in SF.__mro__])
