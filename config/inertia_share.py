# product/inertia_share.py
from django.core.cache import cache
from django.conf import settings

# Import your models (adjust path if different)
from product.models import Category, Product

def build_navbar_categories(request=None):
    """
    Returns a list of parent categories with children array:
    [
      { id, name, category_image, children: [{id,name,category_image}, ...] },
      ...
    ]
    """
    cache_key = "navbar_categories_v1"
    nav = cache.get(cache_key)
    if nav is not None:
        return nav

    parents = Category.objects.filter(parent__isnull=True).prefetch_related('children').order_by('name')

    nav = []
    for p in parents:
        children = []
        for c in p.children.all().order_by('name'):
            children.append({
                "id": c.id,
                "name": c.name,
                "category_image": c.category_image.url if c.category_image else None
            })

        nav.append({
            "id": p.id,
            "name": p.name,
            "category_image": p.category_image.url if p.category_image else None,
            "children": children
        })

    # cache for 15 minutes
    cache.set(cache_key, nav, 60 * 15)
    return nav


# product/inertia_share.py  (only the product mapping function + helper shown here)
from django.core.cache import cache
from django.conf import settings

from product.models import Category, Product

PLACEHOLDER = getattr(settings, "MEGA_MENU_PLACEHOLDER_IMAGE", "/static/images/placeholder.jpg")

def _get_image_url_for_product(prod, request=None):
    """
    Try common attributes and fall back to placeholder. Return absolute URL if request passed.
    """
    # direct candidate fields
    candidate_fields = ["image_url", "image", "photo", "thumbnail", "cover_image"]
    for fld in candidate_fields:
        if not hasattr(prod, fld):
            continue
        val = getattr(prod, fld)
        if not val:
            continue
        if isinstance(val, str):
            return request.build_absolute_uri(val) if request else val
        try:
            url = val.url
            return request.build_absolute_uri(url) if request else url
        except Exception:
            continue

    # try related image sets (common related_name conventions)
    related_sets = ["images", "productimage_set", "photos", "product_photos", "product_images"]
    for rel_name in related_sets:
        rel = getattr(prod, rel_name, None)
        if rel is None:
            continue
        try:
            first = rel.all()[0]
        except Exception:
            continue
        for fld in ("image", "image_url", "photo"):
            if hasattr(first, fld):
                val = getattr(first, fld)
                if not val:
                    continue
                if isinstance(val, str):
                    return request.build_absolute_uri(val) if request else val
                try:
                    url = val.url
                    return request.build_absolute_uri(url) if request else url
                except Exception:
                    continue

    # nothing found -> placeholder
    return request.build_absolute_uri(PLACEHOLDER) if request else PLACEHOLDER


def build_products_by_navbar_category(request=None):
    """
    Build mapping:
      { "<child_name>": [product_dicts...], "<parent_name>": [aggregated...], "__all__": [...] }
    Ensures parent entries exist even if parent has no children and products assigned to parent directly.
    """
    cache_key = "products_by_navbar_category_v3"
    mapping = cache.get(cache_key)
    if mapping is not None:
        return mapping

    mapping = {}
    SAMPLE_LIMIT = getattr(settings, "MEGA_MENU_SAMPLE_PRODUCTS", 8)

    parents = Category.objects.filter(parent__isnull=True).prefetch_related('children').order_by('name')

    for parent in parents:
        parent_acc = []

        # 1) Fetch products assigned directly to the parent category (if any)
        parent_qs = Product.objects.filter(category_id=parent.id).select_related('category').order_by('-created_at')[:SAMPLE_LIMIT]
        parent_items = []
        for p in parent_qs:
            slug = getattr(p, "slug", None) or str(getattr(p, "id", None))
            title = getattr(p, "title", None) or getattr(p, "name", None) or ""
            image_url = _get_image_url_for_product(p, request=request)
            price = float(p.price) if hasattr(p, "price") and p.price is not None else None

            item = {
                "id": p.id,
                "slug": slug,
                "title": title,
                "image_url": image_url,
                "price": price,
            }
            parent_items.append(item)
        if parent_items:
            # store parent-mapped products (will be merged later too)
            mapping[parent.name] = parent_items.copy()
            parent_acc.extend(parent_items)

        # 2) For each child, fetch products and add mapping for child.name
        for child in parent.children.all().order_by('name'):
            qs = Product.objects.filter(category_id=child.id).select_related('category').order_by('-created_at')[:SAMPLE_LIMIT]
            items = []
            for prod in qs:
                slug = getattr(prod, "slug", None) or str(getattr(prod, "id", None))
                title = getattr(prod, "title", None) or getattr(prod, "name", None) or ""
                image_url = _get_image_url_for_product(prod, request=request)
                price = float(prod.price) if hasattr(prod, "price") and prod.price is not None else None

                items.append({
                    "id": prod.id,
                    "slug": slug,
                    "title": title,
                    "image_url": image_url,
                    "price": price,
                })

            mapping[child.name] = items
            parent_acc.extend(items)

        # 3) Ensure parent aggregate exists (dedupe parent_acc by id)
        dedup = []
        seen = set()
        for it in parent_acc:
            pid = it.get("id")
            if pid not in seen:
                seen.add(pid)
                dedup.append(it)
            if len(dedup) >= SAMPLE_LIMIT:
                break
        if parent.name not in mapping:
            mapping[parent.name] = dedup
        else:
            # merge and dedupe with existing parent mapping (parent_items we added earlier)
            existing = mapping[parent.name] or []
            # merge preserving order: existing first, then dedup extras
            merged = existing.copy()
            for it in dedup:
                if it.get("id") not in {x.get("id") for x in merged}:
                    merged.append(it)
            mapping[parent.name] = merged[:SAMPLE_LIMIT]

    # 4) Build "__all__" bucket (unique)
    all_list = []
    seen = set()
    for lst in mapping.values():
        for it in lst:
            pid = it.get("id")
            if pid not in seen:
                seen.add(pid)
                all_list.append(it)
    mapping["__all__"] = all_list[:SAMPLE_LIMIT]

    cache.set(cache_key, mapping, 60 * 15)
    return mapping

