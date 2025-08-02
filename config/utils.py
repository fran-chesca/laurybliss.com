# config/utils.py
from product.models import (
    Category,
    Product,
)  # Adjust if your Category model is elsewhere
from collections import defaultdict
from django.core.cache import cache


from inertia import render as inertia_render


def render(request, component, props=None):
    """
    Wrap Inertia’s render to automatically inject `auth.user`
    into every page’s props.
    """
    data = props.copy() if props else {}
    data["auth"] = {
        "user": request.user.is_authenticated
        and {
            "username": request.user.username,
        }
    }
    return inertia_render(request, component, data)


def get_categories():
    """
    Returns a nested dictionary of categories:
    {
        'Parent Category': {
            'Child Category': [],
            'Another Child': [],
             '__all__': [...]  # Optional flat list
         },
        ...
    }
    """
    categories = {}

    # Get all parent (top-level) categories
    parent_categories = Category.objects.filter(parent__isnull=True).prefetch_related(
        "children"
    )

    for parent in parent_categories:
        child_dict = {}

        # Get all children of this parent
    children = parent.children.all()  # Assuming you have a related_name='children'

    for child in children:
        child_dict[child.name] = []  # You can fill with products later if needed

    # Optional: include a special key for all subcategories
    # child_dict['__all__'] = []  # Useful for filtering

    categories[parent.name] = child_dict

    return categories


def get_navbar_data():
    """
    Returns navbar data using only 'name' — no 'slug' used.
    Uses list-based structure to avoid overwriting.
    """
    cache_key = "navbar_data_no_slug_v3"
    cached = cache.get(cache_key)
    if cached:
        return cached

    # Build: [{ name: "Clothing", children: [...] }, ...]
    categories = []
    products_by_category = {}  # Use "Parent → Child" as key

    parents = Category.objects.filter(parent__isnull=True).prefetch_related("children")

    for parent in parents:
        parent_data = {"name": parent.name, "children": []}

        for child in parent.children.all():
            # Add child to parent list
            parent_data["children"].append(
                {
                    "name": child.name,
                    "id": child.id,
                }
            )

            # Use "Parent → Child" as key for product grouping
            group_key = f"{parent.name} → {child.name}"

            products = Product.objects.filter(
                category=child, images__isnull=False
            ).prefetch_related("images")[:10]

            products_by_category[group_key] = [
                {
                    "id": p.id,
                    "title": p.title,
                    "slug": p.slug,
                    "image_url": (
                        p.images.first().image.url
                        if p.images.exists()
                        else "/placeholder.jpg"
                    ),
                    "price": float(p.price),
                }
                for p in products
            ]

        # Also add all products under parent
        all_products = Product.objects.filter(
            category__parent=parent, images__isnull=False
        ).prefetch_related("images")[:20]

        products_by_category[parent.name] = [
            {
                "id": p.id,
                "title": p.title,
                "slug": p.slug,
                "image_url": (
                    p.images.first().image.url
                    if p.images.exists()
                    else "/placeholder.jpg"
                ),
                "price": float(p.price),
            }
            for p in all_products
        ]

        categories.append(parent_data)

    result = {
        "navbarCategories": categories,
        "productsByNavbarCategory": products_by_category,
    }

    cache.set(cache_key, result, 60 * 60)
    return result
