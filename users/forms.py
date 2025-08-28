# users/forms.py
from allauth.account.forms import SignupForm
from django import forms

class CustomSignupForm(SignupForm):

    def save(self, request):
        user = super().save(request)
        user.save()
        return user
