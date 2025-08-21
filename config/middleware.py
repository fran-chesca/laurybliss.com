# config/middleware.py
import json
from django.utils.deprecation import MiddlewareMixin
from allauth.account.models import EmailAddress
from django.contrib import messages

# import the share helper from the inertia adapter you installed.
# inertia-django exposes `share` at `inertia.share`
try:
    from inertia import share
except Exception:
    # fallback import name for alternate adapters (django_inertia)
    try:
        from django_inertia import Inertia as _Inertia
        share = _Inertia.share
    except Exception:
        share = None

class InertiaUserMiddleware(MiddlewareMixin):
    """
    Share `auth` and `cartCount` via Inertia's share() helper so that
    the prop is included in both initial HTML and XHR Inertia responses.
    """
    def _build_auth_user(self, request):
        user = getattr(request, "user", None)
        if user and user.is_authenticated:
            verified = EmailAddress.objects.filter(
                user=user, email=user.email, verified=True
            ).exists()
            return {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "is_active": user.is_active,
                "email_verified": verified,
                "role": getattr(user, "role", "viewer"),
                "is_superuser": user.is_superuser,
            }
        return None

    def process_request(self, request):
        # If `share` isn't available, log so you can fix the adapter/import.
        if share is None:
            print("[InertiaUserMiddleware] ERROR: inertia share() not available. Check INSTALLED_APPS / package name.")
            return None

        auth_user = self._build_auth_user(request)
        cart_count = request.session.get("cart_count", 0)

        # Use share to register shared props for Inertia responses.
        # share accepts either a callable or a value; the callable form
        # is lazy-evaluated per-request in many adapters.
        try:
            share(request, auth=lambda: {"user": auth_user})
            share(request, cartCount=lambda: cart_count)
            # debug log
            print("[InertiaUserMiddleware] share() called; auth_user:", auth_user)
        except Exception as e:
            print("[InertiaUserMiddleware] share() failed:", e)

        return None

    def process_response(self, request, response):
        # Add a tiny header so you can quickly spot whether auth was shared
        try:
            # The adapter when rendering will include shared props; add a header
            # indicating we attempted to share auth (value true/false).
            response["X-Inertia-Auth-Attempted"] = json.dumps(True)
        except Exception:
            pass
        return response




