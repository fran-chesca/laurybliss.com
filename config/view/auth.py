import json
from django.contrib.auth import login
from allauth.account.forms import LoginForm
from allauth.account.utils import complete_signup
from allauth.account import app_settings as allauth_settings
from django.shortcuts import redirect
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_http_methods
from inertia import render
from django.conf import settings
from users.forms import CustomSignupForm as SignupForm


def skip_if_authenticated(view_func):
    def wrapper(request, *args, **kwargs):
        if request.user.is_authenticated:
            return redirect(allauth_settings.LOGIN_REDIRECT_URL)
        return view_func(request, *args, **kwargs)
    return wrapper



@csrf_protect
@require_http_methods(["GET", "POST"])
def login_view(request):
    if request.method == "GET":
        return render(request, "Auth/Login")

    # parse JSON or form‑encoded payload
    if request.content_type == "application/json":
        payload = json.loads(request.body.decode("utf-8"))
    else:
        payload = request.POST

    # Pass `request` into the form!
    form = LoginForm(data=payload, request=request)

    if form.is_valid():
        user = form.user
        login(request, user)
        return redirect(settings.LOGIN_REDIRECT_URL)

    return render(request, "Auth/Login", props={
        "errors": form.errors.get_json_data()
    })

# views/auth_views.py

import json
from django.conf import settings
from django.shortcuts import redirect
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_http_methods

from users.forms import CustomSignupForm as SignupForm
from allauth.account.utils import complete_signup
from allauth.account import app_settings as allauth_settings

@csrf_protect
@require_http_methods(["GET", "POST"])
def signup_view(request):
    if request.method == "GET":
        return render(request, "Auth/Signup")

    # Parse JSON or form data
    if request.content_type == "application/json":
        payload = json.loads(request.body.decode("utf-8"))
    else:
        payload = request.POST

    # ⚠️ DO NOT pass `request` here
    form = SignupForm(data=payload)

    if form.is_valid():
        # Pass request to save() so Allauth can handle verification, IP, etc.
        user = form.save(request)
        return complete_signup(
            request,
            user,
            allauth_settings.EMAIL_VERIFICATION,
            settings.LOGIN_REDIRECT_URL,
        )

    return render(request, "Auth/Signup", props={
        "errors": form.errors.get_json_data()
    })


def profile_view(request):
    return render(request, "Auth/Profile")