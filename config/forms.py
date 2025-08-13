# accounts/forms.py
from django import forms
from django.contrib.auth.forms import UserCreationForm
from users.models import User

class CustomUserCreationForm(UserCreationForm):
    ROLE_CHOICES = (
        ('admin', 'Admin (2nd-in-command)'),
        ('staff', 'Staff'),
    )

    role = forms.ChoiceField(choices=ROLE_CHOICES)
    email = forms.EmailField(required=True)

    class Meta:
        model = User
        fields = ('username', 'email', 'role', 'password1', 'password2')

    def save(self, commit=True):
        user = super().save(commit=False)
        user.email = self.cleaned_data['email']
        user.role = self.cleaned_data['role']
        # both admins and staff must be staff in Django’s eyes
        user.is_staff = True
        # only the superuser (via view logic) will be allowed to set is_superuser:
        if user.role == 'admin':
            user.is_superuser = False
        if commit:
            user.save()
        return user
