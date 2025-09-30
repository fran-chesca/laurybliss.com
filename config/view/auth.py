
from django.contrib.auth import login,logout


from allauth.account.utils import send_email_confirmation
from allauth.account.forms import LoginForm
from users.forms import CustomSignupForm
import json
import logging

from django.shortcuts import redirect

import json
import logging

from django.conf import settings
from django.contrib.auth import login
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_http_methods
from django.contrib import messages

from inertia import render
from allauth.account.forms import LoginForm


logger = logging.getLogger(__name__)
def is_inertia_request(request):
    """
    Detect if request originated from Inertia (XHR).
    Inertia clients send the 'X-Inertia' header.
    """
    # Django 3.2+ exposes headers via request.headers
    try:
        return request.headers.get("X-Inertia", "").lower() == "true"
    except Exception:
        # fallback to META
        return request.META.get("HTTP_X_INERTIA", "").lower() == "true"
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

    # Instantiate form (request is passed to try_save, not the constructor)
    form = CustomSignupForm(data=data)

    if form.is_valid():
        # Follow allauth's v65+ API: try_save returns (user, response)
        try:
            user, resp = form.try_save(request)
        except Exception as e:
            logger = logging.getLogger(__name__)
            logger.exception("Signup try_save failed: %s", e)
            return render(
                request,
                "Auth/Signup",
                props={"errors": {"__all__": [{"message": "Internal error during signup."}]}},
            )
        if resp:
            # allauth wants to control the response (redirect / stage)
            return resp
        return redirect("email_sent")  # fallback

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
@require_http_methods(["POST"])
def resend_confirmation_view(request):
    """
    Resend email confirmation to the given email.
    Body accepts JSON {"email": "..."} or form-encoded.
    Returns JSON {ok: true} on success
    """
    try:
        payload = (
            json.loads(request.body.decode("utf-8"))
            if request.content_type == "application/json"
            else request.POST
        )
        email = (payload.get("email") or "").strip().lower()
        if not email:
            return JsonResponse({"error": "Email is required."}, status=400)

        from allauth.account.models import EmailAddress, EmailConfirmation

        ea = EmailAddress.objects.filter(email__iexact=email).order_by("-id").first()
        if not ea:
            return JsonResponse({"error": "No account found for this email."}, status=404)
        if ea.verified:
            return JsonResponse({"ok": True, "alreadyVerified": True})

        confirmation = EmailConfirmation.create(ea)
        confirmation.send(request=request, signup=True)
        return JsonResponse({"ok": True})
    except Exception as e:
        logger.exception("resend_confirmation_view error: %s", e)
        return JsonResponse({"error": "Internal error"}, status=500)


@csrf_protect
@require_http_methods(["GET"])
def forgot_password_view(request):
    return render(request, "Auth/ForgotPassword")





@csrf_protect
@require_http_methods(["GET", "POST"])
def login_view(request):
    """
    Login view:
    - GET: render login page
    - POST: validate credentials, login user, flash success, redirect
    - On error: re-render login page with errors
    """
    if request.method == "GET":
        return render(request, "Auth/Login")

    # Parse incoming payload
    try:
        if request.content_type == "application/json":
            payload = json.loads(request.body.decode("utf-8") or "{}")
        else:
            payload = request.POST.copy()
    except Exception as e:
        logger.exception("Failed to parse login payload")
        messages.error(request, "Invalid request payload.")
        return render(
            request,
            "Auth/Login",
            props={"errors": {"__all__": [{"message": "Invalid request payload."}]}}
        )

    try:
        form = LoginForm(data=payload, request=request)

        if form.is_valid():
            # Authenticate and login
            login(request, form.user)

            # ✅ Add flash message
            messages.success(request, "Login successful!")

            # Redirect to homepage (or settings.LOGIN_REDIRECT_URL)
            return redirect(settings.LOGIN_REDIRECT_URL)

        # Validation failed
        return render(
            request,
            "Auth/Login",
            props={
                "errors": form.errors.get_json_data(),
                "old": {k: payload.get(k) for k in ("login",) if payload.get(k) is not None},
            },
        )

    except Exception as exc:
        logger.exception("Unhandled exception in login_view: %s", exc)
        messages.error(request, "An internal error occurred. Please try again later.")
        return render(
            request,
            "Auth/Login",
            props={"errors": {"__all__": [{"message": "An internal error occurred. Please try again later."}]}}
        )


@csrf_protect
@require_http_methods(["POST"])
def profile_view(request):
    return render(request, "Profile")

def logout_view(request):
    logout(request)
    return redirect("/")
