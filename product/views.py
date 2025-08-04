from inertia import render
from django.http import JsonResponse, HttpResponseForbidden
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json
from django.http import JsonResponse, HttpResponseBadRequest
from django.contrib.auth.decorators import login_required
from .models import Product, Review, ReviewMedia, Category, ProductVideo, ProductGroup
from django.shortcuts import get_object_or_404
from collections import defaultdict
from django.db.models import Q, Avg, Count
from django.views.decorators.http import require_GET
from django.utils.functional import SimpleLazyObject
from config.utils import get_navbar_data

from datetime import datetime
from django.utils import timezone
from datetime import timedelta

def product_list(request):
    """
    Renders /products/ grouped by category → parent → children.
    Includes both Products and ProductGroups.
    Supports filtering by ?category= and searching via ?q=.
    Also annotates each item with `is_new` (added in last 30d) and `is_best` (top sellers).
    """

    qs = (
        Product.objects.filter(images__isnull=False)
        .distinct()
        .prefetch_related("category__parent", "images", "reviews")
    )

    # 🔥 Filter by multiple ?category=
    category_filter = request.GET.getlist("category")
    if category_filter:
        qs = qs.filter(category__name__in=category_filter)

    category_filter = request.GET.getlist('category')
    query           = request.GET.get("q")

    # 1) Figure out “best” products (top 10 by transaction count)
    best_qs = (
        Product.objects
        .annotate(order_count=Count('transactions'))
        .filter(order_count__gt=0)
        .order_by('-order_count')[:10]
    )
    # grab the highest order_count among those ten
    max_orders = best_qs[0].order_count if best_qs else 0
    # all products that hit that same peak count
    best_ids   = set(
        Product.objects
        .annotate(order_count=Count('transactions'))
        .filter(order_count=max_orders)
        .values_list('id', flat=True)
    )

    # 2) Define “new” threshold
    new_threshold = timezone.now() - timedelta(days=30)

    # 3) Base product queryset
    product_qs = (
        Product.objects
        .filter(images__isnull=False)
        .distinct()
        .prefetch_related('category__parent', 'images', 'reviews')
        .select_related('group')
    )
    if category_filter:
        product_qs = product_qs.filter(category__name__in=category_filter)
    if query:


        product_qs = product_qs.filter(
            Q(title__icontains=query) |
            Q(category__name__icontains=query)
        )

    # 4) Base group queryset
    group_qs = ProductGroup.objects.filter(product_image__isnull=False)
    if category_filter:
        group_qs = group_qs.filter(grouped_products__category__name__in=category_filter)
    if query:
        group_qs = group_qs.filter(Q(title__icontains=query))

    # 5) Build unified list
    products = []
    for p in qs:
        products.append(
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
                "reviews_count": p.reviews.count(),
                "is_new": p.is_new,
                "is_best": p.is_best,
                "save_amount": p.save_amount,
                "created_at": p.created_at,
                "updated_at": p.updated_at,
                "original_price": (
                    float(p.original_price)
                    if hasattr(p, "original_price") and p.original_price is not None
                    else None
                ),
            }
        )

    for p in product_qs:
        urls           = [img.image.url for img in p.images.all()]
        stock_quantity = getattr(p, 'stock_quantity', 0)
        products.append({
            'id':             p.id,
            'title':          p.title,
            'slug':           p.slug,
            'type':           p.type,
            'group':          getattr(p.group, 'title', None),
            'introduction':   p.introduction,
            'category':       p.category and {'name': p.category.name, 'parent': p.category.parent and p.category.parent.name},
            'images':         urls,
            'image_url':      urls[0] if urls else '',
            'price':          float(p.price),
            'original_price': p.original_price and float(p.original_price),
            'reviews_count':  p.reviews.count(),
            'save_amount':    p.save_amount,
            'created_at':     p.created_at,
            'updated_at':     p.updated_at,
            'stock_quantity': stock_quantity,
            'is_in_stock':    stock_quantity > 0,
            # ← new flags:
            'is_new':         bool(p.created_at and p.created_at >= new_threshold),
            'is_best':        p.id in best_ids,
        })


    for g in group_qs:
        stock_quantity = getattr(g, 'stock_quantity', float('inf'))
        products.append({
            'id':             g.id,
            'title':          g.title,
            'slug':           g.slug,
            'type':           'group',
            'introduction':   g.introduction,
            'category':       None,  # groups don’t have a direct category field
            'images':         [g.product_image.url] if g.product_image else [],
            'image_url':      g.product_image and g.product_image.url or '',
            'price':          float(g.price or 0),
            'original_price': g.original_price and float(g.original_price),
            'reviews_count':  g.reviews.count(),
            'save_amount':    g.save_amount,
            'created_at':     g.created_at,
            'updated_at':     g.updated_at,
            'stock_quantity': stock_quantity,
            'is_in_stock':    stock_quantity > 0,
            # ← same flags applied to the underlying grouped items:
            'is_new':         False,
            'is_best':        False,
        })

    # 6) Group for sidebar by category name
    products_by_category = defaultdict(list)

    for p in qs:
        category_name = p.category.name
        original_price = (
            float(p.original_price)
            if hasattr(p, "original_price") and p.original_price is not None
            else None
        )

        products_by_category[category_name].append(
            {
                "id": p.id,
                "title": p.title,
                "slug": p.slug,
                "category": {
                    "name": category_name,
                    "parent": p.category.parent.name if p.category.parent else None,
                },
                "images": [img.image.url for img in p.images.all()],
                "price": float(p.price),
                "original_price": original_price,
                "image_url": p.images.first().image.url if p.images.exists() else "",
            }
        )

    # Categories grouped by parent
    category_qs = Category.objects.select_related("parent")
    category_dict = defaultdict(list)
    for cat in category_qs:
        parent_name = cat.parent.name if cat.parent else cat.name
        category_dict[parent_name].append(
            {
                "id": cat.id,
                "name": cat.name,
                "parent": cat.parent.name if cat.parent else None,
            }
        )

    return render(
        request,
        "ProductList",
        {
            "products": products,
            "categories": dict(category_dict),
            "activeCategories": category_filter,
            **get_navbar_data(),
            "productsByCategory": dict(products_by_category),
        },
    )



    for item in products:
        cat_info = item.get('category') or {}
        cat_name = cat_info.get('name') or 'Uncategorized'

    products_by_category[cat_name].append(item)

    # 7) Build parent→children category map
    category_qs = Category.objects.select_related('parent')
    category_dict = defaultdict(list)
    for cat in category_qs:
        if cat.parent:
            category_dict[cat.parent.name].append({'id': cat.id, 'name': cat.name})
        else:
            category_dict.setdefault(cat.name, [])

    return render(request, 'ProductList', {
        'products':           products,
        'categories':         dict(category_dict),
        'activeCategories':   category_filter,
        'productsByCategory': dict(products_by_category),
    })

def product_detail(request, slug):
    # Try to load a “normal” product first
    try:
        p = (
            Product.objects
            .select_related('category__parent', 'seller', 'group')
            .prefetch_related('images', 'reviews__author', 'reviews__media_files')
            .get(slug=slug)
        )
        is_group = False
        current_category = p.category
    except Product.DoesNotExist:
        # Fallback to a ProductGroup
        g = get_object_or_404(
            # Remove select_related('category__parent') here – ProductGroup has no category FK
            ProductGroup.objects.prefetch_related('grouped_products__images'),
            slug=slug
        )
        is_group = True
        current_category = None  # no category on groups

    # serializers
    def serialize_product(x):
        return {
            'id': x.id,
            'title': x.title,
            'slug': x.slug,
            'price': float(x.price),
            'original_price': float(x.original_price) if x.original_price else None,
            'image': x.images.first().image.url if x.images.exists() else '',
            'reviews_count': x.reviews.count(),
            'rating': x.reviews.aggregate(Avg('rating'))['rating__avg'] or 0,
            'category': {
                'name': x.category.name,
                'parent': x.category.parent.name if x.category.parent else None,
            },
            'is_group': False,
        }

    def serialize_group(gr):
        return {
            'id': gr.id,
            'title': gr.title,
            'slug': gr.slug,
            'price': float(gr.price or 0),
            'original_price': float(gr.original_price) if gr.original_price else None,
            'image': gr.product_image.url if gr.product_image else '',
            'reviews_count': 0,
            'rating': 0,
            'is_group': True,
        }

    # build related_items
    related_items = []
    if not is_group and current_category:
        prod_qs = (
                      Product.objects
                      .filter(category=current_category)
                      .exclude(slug=slug)
                      .prefetch_related('images')
                  )[:5]
        for pr in prod_qs:
            related_items.append(serialize_product(pr))
    else:
        prod_qs = []

    grp_qs = (
                 ProductGroup.objects
                 .exclude(slug=slug)
             )[:5]
    for gr in grp_qs:
        related_items.append(serialize_group(gr))

    # group logic
    if is_group:
        data = {
            'id': g.id,
            'title': g.title,
            'slug': g.slug,
            'introduction': g.introduction,
            'description': g.description,
            'price': float(g.price or 0),
            'original_price': float(g.original_price) if g.original_price else None,
            'images': [g.product_image.url] if g.product_image else [],
            'seller': None,
            'reviews': [],
            'can_review': False,
            'relatedProducts': related_items,
            'reviews_count': 0,
            'rating': 0,
        }

        grouped_products = []
        for child in g.grouped_products.all().prefetch_related('images'):
            grouped_products.append({
                'id': child.id,
                'title': child.title,
                'slug': child.slug,
                'price': float(child.price),
                'introduction': child.introduction,
                'image': child.images.first().image.url if child.images.exists() else '',
            })

        return render(request, 'ProductDetail', {
            'data': data,
            'groupedProducts': grouped_products,
            'relatedProducts': related_items,
            'is_group': True
        })

    # product logic
    reviews = []
    for r in p.reviews.all():
        reviews.append({
            'id': r.id,
            'user': r.author.username if r.author else 'Anonymous',
            'rating': r.rating,
            'title': r.review_title,
            'description': r.review_description,
            'created_at': r.created_at.isoformat(),
            'media': [
                {
                    'id': m.id,
                    'url': m.file.url,
                    'type': 'video' if m.file.name.lower().endswith(('.mp4', '.mov', '.webm')) else 'image'
                }
                for m in r.media_files.all()
            ],
        })

    grouped_products = []
    if p.group:
        for child in p.group.grouped_products.exclude(id=p.id).prefetch_related('images'):
            grouped_products.append({
                'id': child.id,
                'title': child.title,
                'slug': child.slug,
                'price': float(child.price),
                'introduction': child.introduction,
                'image': child.images.first().image.url if child.images.exists() else '',
            })

    data = {
        'id': p.id,
        'title': p.title,
        'slug': p.slug,
        'introduction': p.introduction,
        'description': p.description,
        'price': float(p.price),
        'original_price': float(p.original_price) if p.original_price else None,
        'images': [img.image.url for img in p.images.all()],
        'seller': p.seller.username if p.seller else None,
        'category': {
            'name': p.category.name,
            'parent': p.category.parent.name if p.category.parent else None,
        } if p.category else None,
        'reviews': reviews,
        'can_review': request.user.is_authenticated,
        'relatedProducts': related_items,
        'reviews_count': p.reviews.count(),
        'rating': p.reviews.aggregate(Avg('rating'))['rating__avg'] or 0,
    }

    return render(request, 'ProductDetail', {
        'data': data,
        'groupedProducts': grouped_products,
        'relatedProducts': related_items,
        'is_group': False
    })




def category_list(request):
    categories = Category.objects.all().select_related('parent')

    category_data = [
        {
            'id': c.id,
            'name': c.name,
            'category_image': c.category_image.url if c.category_image else None,
            'parent': c.parent.name if c.parent else None,
        }
        for c in categories
    ]

    return render(request, 'CategoryList', {
        'categories': category_data,
    })



# views.py
from django.http import JsonResponse
from product.models import ProductVideo, Product

def product_video_list(request):
    videos = ProductVideo.objects.select_related('product').all()
    data = []

    for video in videos:
        prod = video.product
        if not prod:
            continue

        # Example: “related” = three other products in same category
        related_qs = (
            Product.objects
            .filter(category=prod.category)
            .exclude(pk=prod.pk)
            .prefetch_related('images')
            [:3]
        )

        related_data = []
        for r in related_qs:
            img = r.images.first()
            related_data.append({
                'id':    r.id,
                'title': r.title,
                'slug':  r.slug,
                'image': img.image.url if img else "",
                'price': str(r.price),
                'original': str(r.original_price) if r.original_price else None,
            })

        images = prod.images.all()
        data.append({
            'src':         video.video.url if video.video else "",
            'title':       prod.title,
            'slug':        prod.slug,
            'price':       str(prod.price),
            'original':    str(prod.original_price) if prod.original_price else None,
            'image':       images.first().image.url if images.exists() else "",
            'images':      [{'image': img.image.url, 'alt': img.alt} for img in images],
            'description': prod.description or "",
            'related':     related_data,
        })

    return JsonResponse(data, safe=False)




@require_GET
def product_autocomplete(request):
    query = request.GET.get("q", "").strip()
    if not query:
        return JsonResponse([], safe=False)

    qs = Product.objects.filter(
        Q(title__icontains=query) | Q(category__name__icontains=query),
        images__isnull=False,
    ).distinct()[
        :10
    ]  # limit for performance

    results = [
        {
            "id": p.id,
            "title": p.title,
            "category": p.category.name,
            "parent": p.category.parent.name if p.category.parent else None,
        }
        for p in qs
    ]

    return JsonResponse(results, safe=False)


def product_suggestions(request):
    query = request.GET.get("q", "")
    suggestions = []

    if query:
        products = Product.objects.filter(
            Q(title__icontains=query) | Q(category__name__icontains=query)
        ).select_related("category")[
            :10
        ]  # Limit suggestions

        suggestions = [
            {
                "title": p.title,
                "category": p.category.name if p.category else "",
                "slug": p.slug,
            }
            for p in products
        ]

    return JsonResponse({"suggestions": suggestions})


def product_detail(request, slug):
    """
    Renders /products/<slug>/ with full details, reviews,
    and a list of related products in the same category.
    """
    # 1. Fetch the main product with its relations
    p = get_object_or_404(
        Product.objects.select_related("category__parent", "seller").prefetch_related(
            "images", "reviews__author", "reviews__media_files"
        ),
        slug=slug,
    )

    # 2. Helper to serialize related products
    def serialize(prod):
        img_url = prod.images.first().image.url if prod.images.exists() else ""
        return {
            "id": prod.id,
            "title": prod.title,
            "slug": prod.slug,
            "price": float(prod.price),
            "image": img_url,
        }

    # 3. Build related products list
    related_qs = (
        Product.objects.filter(category=p.category)
        .exclude(id=p.id)
        .prefetch_related("images")[:5]
    )
    related_products = [serialize(rp) for rp in related_qs]

    # 4. Serialize reviews
    reviews = []
    for r in p.reviews.all():
        reviews.append(
            {
                "id": r.id,
                "user": r.author.username if r.author else "Anonymous",
                "rating": r.rating,
                "title": r.review_title,
                "description": r.review_description,
                "created_at": r.created_at.isoformat(),
                "media": [
                    {
                        "id": m.id,
                        "url": m.file.url,
                        "type": (
                            "video"
                            if m.file.name.lower().endswith((".mp4", ".mov", ".webm"))
                            else "image"
                        ),
                    }
                    for m in r.media_files.all()
                ],
            }
        )

    # 5. Assemble payload
    data = {
        "id": p.id,
        "title": p.title,
        "slug": p.slug,
        "description": p.description,
        "price": float(p.price),
        "original_price": float(p.original_price) if p.original_price else None,
        "images": [img.image.url for img in p.images.all()],
        "seller": p.seller.username if p.seller else None,
        "category": (
            {
                "name": p.category.name,
                "parent": p.category.parent.name if p.category.parent else None,
            }
            if p.category
            else None
        ),
        "reviews": reviews,
        "can_review": request.user.is_authenticated,
        "relatedProducts": related_products,
    }

    return render(request, "ProductDetail", data)



# CREATE Review
@csrf_exempt  # Use proper CSRF protection for real apps
@login_required
def submit_review(request, slug):
    if request.method != 'POST':
        return HttpResponseBadRequest("POST only")

    product = get_object_or_404(Product, slug=slug)

    # JSON-decode the concerns list
    raw_concerns = request.POST.get("concerns") or "[]"
    try:
        concerns_list = json.loads(raw_concerns)
    except json.JSONDecodeError:
        concerns_list = []

    review = Review.objects.create(
        product=product,
        author=request.user,
        review_title=request.POST.get("reviewTitle", ""),
        review_description=request.POST.get("reviewDescription", ""),
        email=request.POST.get("email", ""),
        age=request.POST.get("age", ""),
        skin_type=request.POST.get("skinType", ""),
        rating=request.POST.get("rating"),
        concerns=concerns_list,  #
    )

    # Save each uploaded media file
    for f in request.FILES.getlist("media"):
        ReviewMedia.objects.create(review=review, file=f)

    return JsonResponse({"message": "Review submitted successfully!"})


# UPDATE Review
@csrf_exempt
@login_required
@require_http_methods(["POST", "PUT"])
def update_review(request, review_id):
    review = get_object_or_404(Review, id=review_id)

    if review.author != request.user:
        return HttpResponseForbidden("Not allowed")

    review.rating = request.POST.get("rating", review.rating)
    review.comment = request.POST.get("review_description", review.comment)
    review.save()

    return JsonResponse({"success": True})


# DELETE Review
@csrf_exempt
@login_required
@require_http_methods(["POST", "DELETE"])
def delete_review(request, review_id):
    review = get_object_or_404(Review, id=review_id)

    if review.author != request.user:
        return HttpResponseForbidden("Not allowed")

    review.delete()
    return JsonResponse({"success": True})


@login_required
def show_review_form(request, slug):
    product = get_object_or_404(
        Product.objects.prefetch_related("images"), id=product_id,
        slug=slug
    )

    image_url = product.images.first().image.url if product.images.exists() else None

    return render(
        request,
        "ReviewFormSection",
        {
            "product": {
                "id": product.id,
                "title": product.title,
                "image": image_url,
            }
        },
    )


@login_required
def review_thanks(request, product_id):
    product = get_object_or_404(Product, id=product_id)
    return render(
        request,
        "ReviewConfirmationPage",
        {"product": {"id": product.id, "title": product.title}},
    )


def review_updated(request, product_id):
    # 1. Fetch the reviewed product
    product = get_object_or_404(Product, pk=product_id)

    # 2. Query up to 10 other products in the same category,
    #    ordered by descending review count.
    related_qs = (
        Product.objects.filter(category=product.category)  # same category
        .exclude(pk=product.pk)  # not the same product
        .annotate(reviews_count=Count("reviews"))  # count their reviews
        .order_by("-reviews_count")[:10]
        .prefetch_related("images")
    )

    # 3. Serialize for the front-end
    products = []
    for p in related_qs:
        products.append(
            {
                "id": p.id,
                "title": p.title,
                "slug": p.slug,
                "image": p.images.first().image.url if p.images.exists() else "",
                "reviews": p.reviews_count,
                "price": float(p.price),
            }
        )

    # 4. Render, passing both the single product and the list
    return render(
        request,
        "ReviewUpdatedPage",
        {
            "product": {
                "id": product.id,
                "title": product.title,
            },
            "products": products,
        },
    )


def submit_review_media(request, product_id):
    if request.method == "POST":
        product = get_object_or_404(Product, id=product_id)
    return render(request, 'ReviewFormSection', {
        'product': {
            'slug': slug,
            'title': product.title,
            'image': image_url,
        }
    })



def submit_review_media(request, slug):
    if request.method == 'POST':
        product = get_object_or_404(Product, slug=slug)
        user = request.user

        # Get the user's review for this product
        review = Review.objects.filter(product=product, user=user).last()
        if not review:
            return JsonResponse({"error": "Review not found"}, status=404)

        for uploaded_file in request.FILES.getlist("media"):
            file_type = (
                "video" if uploaded_file.content_type.startswith("video") else "image"
            )
            ReviewMedia.objects.create(
                review=review, file=uploaded_file, type=file_type
            )

        return JsonResponse({"message": "Media uploaded successfully"})

    return JsonResponse({"error": "Invalid method"}, status=405)


@login_required
def dashboard_view(request):
    return render(
        request,
        "DashboardViewer",
        {
            "auth": {
                "user": {
                    "username": request.user.username,
                    "email": request.user.email,
                }
            }
        },
    )
