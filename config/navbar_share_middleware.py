# config/navbar_share_middleware.py
from django.utils.deprecation import MiddlewareMixin

# try both common inertia adapters
try:
    from inertia import share
except Exception:
    try:
        from django_inertia import Inertia as _Inertia
        share = _Inertia.share
    except Exception:
        share = None

# Import the builders - adjust module path if you put inertia_share.py elsewhere
from config.inertia_share import build_navbar_categories, build_products_by_navbar_category

class NavbarCategoriesMiddleware(MiddlewareMixin):
    """
    Middleware that shares `navbarCategories` and `productsByNavbarCategory`
    via inertia.share(request, ...) per-request.
    """
    def process_request(self, request):
        if share is None:
            # adapter not available; skip
            return None

        try:
            # pass lazy callables so adapter evaluates per-request
            share(
                request,
                navbarCategories=lambda: build_navbar_categories(request),
                productsByNavbarCategory=lambda: build_products_by_navbar_category(request),
            )
        except Exception as e:
            # Log but don't crash the request lifecycle
            print("[NavbarCategoriesMiddleware] share() failed:", e)
        return None
