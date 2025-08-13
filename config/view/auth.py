import json
from django.conf import settings
from django.contrib.auth import login
from django.shortcuts import redirect
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_http_methods
from inertia import render

from allauth.account.utils import send_email_confirmation
from allauth.account.forms import LoginForm
from users.forms import CustomSignupForm


@csrf_protect
@require_http_methods(["GET", "POST"])
def signup_view(request):
    if request.method == "GET":
        return render(request, "Auth/Signup")  # Inertia will handle this

    data = (
        json.loads(request.body.decode("utf-8"))
        if request.content_type == "application/json"
        else request.POST
    )

    form = CustomSignupForm(data=data)

    if form.is_valid():
        user = form.save(request)
        send_email_confirmation(request, user, signup=True)
        return redirect("email_sent")  # Inertia redirect

    # Return Inertia-compatible error structure
    return render(
        request,
        "Auth/Signup",
        props={"errors": form.errors.get_json_data()},
    )


@csrf_protect
@require_http_methods(["GET"])
def email_sent_view(request):
    # Simple page asking user to check their inbox
    return render(request, "Auth/EmailSent")


@csrf_protect
@require_http_methods(["GET", "POST"])
def login_view(request):
    if request.method == "GET":
        return render(request, "Auth/Login")

    data = (
        json.loads(request.body.decode("utf-8"))
        if request.content_type == "application/json"
        else request.POST
    )
    form = LoginForm(data=data, request=request)

    if form.is_valid():
        login(request, form.user)
        return redirect(settings.LOGIN_REDIRECT_URL)

    return render(
        request,
        "Auth/Login",
        props={"errors": form.errors.get_json_data()},
    )

@csrf_protect
@require_http_methods(["POST"])
def profile_view(request):
    return render(request, "Profile")
