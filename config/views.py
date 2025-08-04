# config/views.py

from inertia import render
from config.utils import render, get_navbar_data  # our helper that injects `auth`
from django.views.generic import TemplateView
from django.contrib.auth import logout
from django.views.decorators.http import require_POST
from django.shortcuts import redirect
from django.db.models import Q
from product.models import Product, Category
from collections import defaultdict
from datetime import timedelta
from django.utils import timezone
from django.db.models import Count, Prefetch
from transactions.models import Transaction  # Make sure this is correct
from django.http import JsonResponse
from django.views import View


def home(request):
    def serialize(prod):
        img_url = prod.images.first().image.url if prod.images.exists() else ""
        return {
            "id": prod.id,
            "title": prod.title,
            "slug": prod.slug,
            "price": float(prod.price),
            "image": img_url,
        }

    # Best-selling products logic
    best_products_qs = (
        Product.objects.annotate(order_count=Count("transactions"))
        .filter(order_count__gt=0)
        .order_by("-order_count")
    )

    top_10_best_products = best_products_qs[:10]
    max_orders = top_10_best_products[0].order_count if top_10_best_products else 0
    best_ids = best_products_qs.filter(order_count=max_orders).values_list("id", flat=True)

    new_threshold = timezone.now() - timedelta(days=30)

    highlighted_qs = (
        Product.objects.filter(images__isnull=False)
        .distinct()
        .prefetch_related("images", "reviews", "category")
    )

    highlighted_products = []
    all_flat_products = []

    for p in highlighted_qs:
        urls = [img.image.url for img in p.images.all()]
        is_new = p.created_at >= new_threshold if p.created_at else False
        is_best = p.id in best_ids

        product_data = {
            "id": p.id,
            "slug": p.slug,
            "title": p.title,
            "image1": urls[0] if urls else "",
            "image2": urls[1] if len(urls) > 1 else (urls[0] if urls else ""),
            "images": urls,
            "price": float(p.price),
            "original_price": float(p.original_price) if p.original_price else None,
            "reviews_count": p.reviews.count(),
            "save_amount": p.save_amount,
            "is_new": is_new,
            "is_best": is_best,
            "created_at": p.created_at.isoformat() if p.created_at else None,
            "category": (
                {
                    "name": p.category.name,
                    "parent": (
                        p.category.parent.name
                        if p.category and p.category.parent
                        else None
                    ),
                }
                if p.category else None
            ),
        }
        highlighted_products.append(product_data)
        all_flat_products.append(p)

    # Initialize products_by_category dictionary
    products_by_category = {}

    # Group Subcategories under Parent Categories
    parent_categories = Category.objects.filter(parent__isnull=True)

    for parent in parent_categories:
        cat_dict = {"subcategories": [], "products": []}

        # Get subcategories of this parent
        subcategories = parent.children.all()

        for subcat in subcategories:
            subcat_products = Product.objects.filter(category=subcat).prefetch_related("images", "reviews", "category")

            product_list = []
            for p in subcat_products:
                urls = [img.image.url for img in p.images.all()]
                product_data = {
                    "id": p.id,
                    "slug": p.slug,
                    "title": p.title,
                    "image_url": urls[0] if urls else "",
                    "hover_image_url": urls[1] if len(urls) > 1 else (urls[0] if urls else ""),
                    "images": urls,
                    "price": float(p.price),
                    "original_price": float(p.original_price) if p.original_price else None,
                    "reviews_count": p.reviews.count(),
                    "save_amount": p.save_amount,
                    "category": (
                        {
                            "name": p.category.name,
                            "parent": (
                                p.category.parent.name if p.category and p.category.parent else None
                            ),
                        }
                        if p.category else None
                    ),
                }
                product_list.append(product_data)
                all_flat_products.append(product_data)

            # Add subcategory with its products to cat_dict
            cat_dict["subcategories"].append({"name": subcat.name, "products": product_list})
            cat_dict["products"].extend(product_list)

        # Add the parent category entry to products_by_category
        products_by_category[parent.name] = cat_dict

    # Related Products
    qs = Product.objects.filter(images__isnull=False).distinct().prefetch_related("category__parent", "images")

    related_products = []
    for p in qs:
        if not p.category:
            continue
        related_products.append(
            {
                "id": p.id,
                "title": p.title,
                "slug": p.slug,
                "category": {
                    "name": p.category.name,
                    "parent": p.category.parent.name if p.category.parent else None,
                },
                "images": [img.image.url for img in p.images.all()],
                "price": float(p.price),
                "original_price": float(p.original_price) if p.original_price else None,
                "image_url": p.images.first().image.url if p.images.exists() else "",
            }
        )

    # Navbar Data
    navbar_data = get_navbar_data()

    # All Categories Tree (for menu, filter etc.)
    all_categories = Category.objects.prefetch_related("children").all()

    category_data = []
    for cat in all_categories:
        category_data.append(
            {
                "id": cat.id,
                "name": cat.name,
                "category_image": cat.category_image.url if cat.category_image else "",
                "parent_id": cat.parent.id if cat.parent else None,
            }
        )

    return render(
        request,
        "Home",
        {
            "highlightedProducts": highlighted_products,
            "productsByCategory": products_by_category,
            "relatedProducts": related_products,
            **navbar_data,
            "categories": category_data,
        },
    )



class MegaMenuView(View):
    def get(self, request):
        try:

            categories = Category.objects.filter(parent__isnull=True).prefetch_related(
                Prefetch("children", queryset=Category.objects.all())
            )[
                :10
            ]  # Limit for demo

            products = Product.objects.filter(category__isnull=False).select_related(
                "category"
            )[:12]

            return JsonResponse(
                {
                    "status": "success",
                    "categories": [
                        {
                            "id": c.id,
                            "name": c.name,
                            "is_parent": True,
                            "product_count": c.children.count(),
                            "children": [
                                {
                                    "id": child.id,
                                    "name": child.name,
                                    "is_parent": False,
                                    "product_count": child.product_set.count(),
                                }
                                for child in c.children.all()
                            ],
                        }
                        for c in categories
                    ],
                    "products_by_category": {
                        # Group products by category name
                    },
                }
            )
        except Exception as e:
            return JsonResponse({"status": "error", "message": str(e)}, status=500)


@require_POST
def custom_logout(request):
    """
    Log out the user and redirect to home.
    """
    logout(request)
    return redirect("Home")


class AccountPendingView(TemplateView):
    """
    GET /accounts/pending/
    Renders the allauth “pending” page when admin approval is required.
    """

    template_name = "account/pending.html"

    def get_context_data(self, **kwargs):
        ctx = super().get_context_data(**kwargs)
        # Inject auth so navbar still works here too
        user = self.request.user
        ctx["auth"] = {
            "user": user.is_authenticated
            and {
                "username": user.username,
            }
        }
        return ctx


def about(request):
    return render(request, "About")


def contact(request):
    return render(request, "Contact")


def checkout(request):
    return render(request, "CheckoutSection")
