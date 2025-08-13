# users/forms.py
from allauth.account.forms import SignupForm
from django import forms

class CustomSignupForm(SignupForm):
    address = forms.CharField(widget=forms.Textarea, required=True)

    def save(self, request):
        user = super().save(request)
        user.address = self.cleaned_data['address']
        user.save()
        return user
