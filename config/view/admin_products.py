from product.models import Product, Category, Review , ReviewMedia,ProductGroup,ProductVideo
from product.models import ProductImage
from django.http import HttpResponseBadRequest, JsonResponse
import json
from django.views.decorators.http import require_POST
from django.core.paginator import Paginator
from django.contrib.admin.views.decorators import staff_member_required
from django.utils.text import slugify
from django.db.models import Q
from django.shortcuts import get_object_or_404, redirect
from django.views.decorators.http import require_http_methods
from django.views import View
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from django.shortcuts import redirect
from django.contrib import messages
from inertia import render
from users.models import User
from config.permissions import require_superuser, require_second_admin, require_staff


@method_decorator(csrf_exempt, name='dispatch')
@method_decorator(staff_member_required, name='dispatch')
class ProductEditView(View):
    """
    - Any is_staff user may GET the edit page (so staff/admin/superuser can view),
      but only 'admin' role or superuser may change all fields.
    - Plain staff (role == 'staff') may only update stock_quantity.
    """

    def dispatch(self, request, *args, **kwargs):
        # Basic gate: must be at least staff (or superuser). require_staff should raise PermissionDenied otherwise.
        require_staff(request.user)
        return super().dispatch(request, *args, **kwargs)

    def get(self, request, pk):
        product = get_object_or_404(Product, pk=pk)
        categories = Category.objects.values("id", "name")
        groups = ProductGroup.objects.values("id", "title")
        sellers_qs = User.objects.filter(role='author').values("id", "username", "first_name", "last_name")

        sellers = [
            {"id": s["id"], "name": f"{s['first_name']} {s['last_name']}".strip() or s["username"]}
            for s in sellers_qs
        ]

        # tell frontend whether the current user can fully edit
        can_edit_full = bool(request.user.is_superuser or getattr(request.user, "role", "") == "admin")


        return render(request, "Admin/products/ProductEdit", {
            "product": {
                "id": product.id,
                "type": product.type,
                "group": product.group.id if product.group else '',
                "title": product.title,
                "description": product.description,
                "introduction": product.introduction,
                "price": float(product.price),
                "original_price": float(product.original_price) if product.original_price else '',
                "stock_quantity": product.stock_quantity,
                "category": product.category.id if product.category else '',
                "seller": product.seller.id if product.seller else '',
            },
            "categories": list(categories),
            "groups": list(groups),
            "sellers": sellers,
            # info for client-side UI
            "auth": {
                "user": {
                    "id": request.user.id,
                    "username": request.user.username,
                    "role": getattr(request.user, "role", None),
                    "is_superuser": bool(request.user.is_superuser),
                    "is_staff": bool(request.user.is_staff),
                }
            },
            "can_edit_full": can_edit_full,

        })

    def post(self, request, pk):
        product = get_object_or_404(Product, pk=pk)
        data = request.POST
        files = request.FILES

        # decide permissions for update
        is_super = bool(request.user.is_superuser)
        is_admin_role = getattr(request.user, "role", "") == "admin"
        is_plain_staff = (getattr(request.user, "role", "") == "staff") and not is_super and not is_admin_role

        if is_plain_staff:
            # staff may only update stock_quantity
            stock_q = data.get("stock_quantity")
            if stock_q is None:
                raise PermissionDenied("Staff can only update stock quantity.")
            try:
                product.stock_quantity = int(stock_q)
            except (TypeError, ValueError):
                # you may want to return JsonResponse with validation errors if using Inertia forms
                messages.error(request, "Stock quantity must be an integer.")
                return redirect(request.path)  # or re-render with error
            product.save()
            messages.success(request, "Stock updated successfully.")
            return redirect("/admin/products/")

        # otherwise admin-role or superuser -> allow full edit (sanitized)
        # Validate required fields as needed
        title = data.get("title", product.title).strip()
        if title:
            product.title = title

        description = data.get("description", product.description)
        product.description = description

        product.introduction = data.get("introduction", product.introduction)

        price_val = data.get("price")
        if price_val is not None and price_val != "":
            try:
                product.price = float(price_val)
            except ValueError:
                messages.error(request, "Price must be a number.")
                return redirect(request.path)

        original_price_val = data.get("original_price")
        product.original_price = (float(original_price_val) if original_price_val else None)

        stock_q = data.get("stock_quantity")
        if stock_q is not None and stock_q != "":
            try:
                product.stock_quantity = int(stock_q)
            except ValueError:
                messages.error(request, "Stock quantity must be an integer.")
                return redirect(request.path)

        # category / group / seller binding
        category_id = data.get("category")
        if category_id:
            product.category = Category.objects.filter(id=category_id).first()

        group_id = data.get("group")
        product.group = ProductGroup.objects.filter(id=group_id).first() if group_id else None


        product.category = Category.objects.filter(id=data.get("category")).first()
        product.group = ProductGroup.objects.filter(id=data.get("group")).first() if data.get("group") else None


        product.save()
        messages.success(request, "Product updated successfully.")
        return redirect("/admin/products/")


@method_decorator(csrf_exempt, name='dispatch')
@method_decorator(staff_member_required, name='dispatch')
class ProductCreateView(View):
    def dispatch(self, request, *args, **kwargs):
        # enforce role == 'admin' or superuser
        require_second_admin(request.user)
        return super().dispatch(request, *args, **kwargs)
    def get(self, request):
        categories = Category.objects.values("id", "name")
        groups = ProductGroup.objects.values("id", "title")
        return render(request, "Admin/products/ProductCreate", {
            "categories": list(categories),
            "groups": list(groups),
        })

    def post(self, request):
        data = request.POST
        files = request.FILES

        type = data.get("type", "single")
        title = data.get("title")
        description = data.get("description")
        introduction = data.get("introduction", "")
        category_id = data.get("category")
        group_id = data.get("group")
        price = data.get("price")
        original_price = data.get("original_price")
        stock_quantity = data.get("stock_quantity", 0)

        category = Category.objects.filter(id=category_id).first()
        group = ProductGroup.objects.filter(id=group_id).first() if group_id else None

        product = Product.objects.create(
            type=type,
            title=title,
            slug=slugify(title),
            description=description,
            introduction=introduction,
            price=price,
            original_price=original_price or None,
            stock_quantity=stock_quantity,
            category=category,
            group=group,
        )

        messages.success(request, f"Product '{product.title}' created successfully!")
        return redirect("admin_products")

@staff_member_required
def product_list_view(request):
    require_staff(request.user)
    search_query = request.GET.get("search", "")
    category_name = request.GET.get("category", "")
    product_type = request.GET.get("type", "")

    products = Product.objects.select_related('category', 'group')

    if search_query:
        products = products.filter(
            Q(title__icontains=search_query) |
            Q(description__icontains=search_query) |
            Q(slug__icontains=search_query)
        )

    if category_name:
        products = products.filter(category__name__iexact=category_name)


    if product_type:
        products = products.filter(type=product_type)

    paginator = Paginator(products.order_by('-id'), 10)
    page = request.GET.get("page", 1)
    paginated_products = paginator.get_page(page)

    product_data = [
        {
            "id": p.id,
            "title": p.title,
            "slug": p.slug,
            "description": p.description,
            "price": float(p.price),
            "original_price": float(p.original_price) if p.original_price else None,
            "stock_quantity": p.stock_quantity,
            "created_at": p.created_at.strftime('%Y-%m-%d'),
            "updated_at": p.updated_at.strftime('%Y-%m-%d'),
            "type": p.get_type_display(),
            "category": p.category.name if p.category else None,
            "group": p.group.title if p.group else "-",
        }
        for p in paginated_products
    ]

    categories = Category.objects.values_list("name", flat=True)
    sellers = User.objects.values_list("username", flat=True)

    return render(request, "Admin/products/Products", {
        "products": product_data,
        "pagination": {
            "page": paginated_products.number,
            "total_pages": paginator.num_pages,
            "has_next": paginated_products.has_next(),
            "has_prev": paginated_products.has_previous(),
        },
        "filters": {
            "search": search_query,
            "category": category_name,
            "type": product_type
        },
        "categories": list(categories),
        "auth": {   # <--- add this
            "user": {
                "id": request.user.id,
                "username": request.user.username,
                "role": getattr(request.user, "role", None),
                "is_superuser": bool(request.user.is_superuser),
                "is_staff": bool(request.user.is_staff),
            }
        }

    })


@staff_member_required
def product_delete(request, id):
    require_second_admin(request.user)
    product = get_object_or_404(Product, pk=id)
    product.delete()
    return redirect('admin_products')
@staff_member_required
def product_detail(request, id):
    require_staff(request.user)
    product = get_object_or_404(Product, pk=id)

    return render(request, 'Admin/products/ProductDetail', {
        'product': {
            'id': product.id,
            'title': product.title,
            'description': product.description,
            'introduction': product.introduction,
            'price': float(product.price),
            'original_price': float(product.original_price) if product.original_price else None,
            'stock_quantity': product.stock_quantity,
            'category': product.category.name if product.category else '',
            'created_at': product.created_at.strftime('%Y-%m-%d'),
        }
    })

@method_decorator(csrf_exempt, name='dispatch')
class ProductImageListView(View):
    def dispatch(self, request, *args, **kwargs):
        require_staff(request.user)
        return super().dispatch(request, *args, **kwargs)

    def get(self, request):
        products = Product.objects.all().values('id', 'title')
        selected_product_id = request.GET.get('product')

        images = []
        if selected_product_id:
            product = get_object_or_404(Product, id=selected_product_id)
            images = [{
                "id": img.id,
                "image": request.build_absolute_uri(img.image.url),
                "alt": img.alt or ""
            } for img in product.images.all()]

        return render(request, "Admin/products/ProductImages", {
            "products": list(products),
            "selected_product": int(selected_product_id) if selected_product_id else None,
            "images": images
        })

@method_decorator(csrf_exempt, name='dispatch')
class ProductImageUploadView(View):
    def dispatch(self, request, *args, **kwargs):
        require_second_admin(request.user)
        return super().dispatch(request, *args, **kwargs)

    def post(self, request):
        product_id = request.POST.get('product_id')
        product = get_object_or_404(Product, id=product_id)
        image = request.FILES.get('image')
        alt = request.POST.get('alt', '')

        ProductImage.objects.create(product=product, image=image, alt=alt)
        return redirect(f"/admin/products/images/?product={product_id}")

@method_decorator(csrf_exempt, name='dispatch')
class ProductImageDeleteView(View):
    def dispatch(self, request, *args, **kwargs):
        require_second_admin(request.user)
        return super().dispatch(request, *args, **kwargs)

    def post(self, request, pk):
        image = get_object_or_404(ProductImage, pk=pk)
        product_id = image.product.id
        image.delete()
        return redirect(f"/admin/products/images/?product={product_id}")

@staff_member_required
def review_create_view(request):
    require_staff(request.user)
    if request.method == 'POST':
        data = request.POST
        files = request.FILES

        review = Review.objects.create(
            product_id=data.get('product'),
            author=request.user if data.get('author_type') == 'user' else None,
            email=data.get('email'),
            rating=data.get('rating'),
            review_title=data.get('review_title'),
            review_description=data.get('review_description'),
            comment=data.get('comment'),
            age=data.get('age'),
            skin_type=data.get('skin_type'),
            concerns=json.loads(data.get('concerns', '[]')),
        )

        if files.getlist('media_files'):
            for file in files.getlist('media_files'):
                ReviewMedia.objects.create(review=review, file=file)

        return redirect('/admin/reviews')

    products = Product.objects.values('id', 'title')
    return render(request, 'Admin/products/ReviewCreate', {
        'products': list(products),
        'user': {
            'username': request.user.username,
            'role': request.user.role
        }
    })

@staff_member_required
@csrf_exempt
def review_list_view(request):
    require_staff(request.user)
    search = request.GET.get("search", "")
    rating = request.GET.get("rating", "")
    start_date = request.GET.get("start_date", "")
    end_date = request.GET.get("end_date", "")
    sort = request.GET.get("sort", "date_desc")  # default sorting
    page = int(request.GET.get("page", 1))

    reviews = Review.objects.select_related("product", "author")

    # 🔍 Search Filter
    if search:
        reviews = reviews.filter(
            Q(product__title__icontains=search) |
            Q(review_title__icontains=search) |
            Q(author__username__icontains=search) |
            Q(email__icontains=search)
        )

    # 🌟 Rating Filter
    if rating and rating.isdigit():
        reviews = reviews.filter(rating=int(rating))

    # 📆 Date Range Filter
    if start_date:
        try:
            start = datetime.strptime(start_date, "%Y-%m-%d")
            reviews = reviews.filter(created_at__date__gte=start)
        except ValueError:
            pass

    if end_date:
        try:
            end = datetime.strptime(end_date, "%Y-%m-%d")
            reviews = reviews.filter(created_at__date__lte=end)
        except ValueError:
            pass

    # ↕️ Sort
    sort_map = {
        "rating_asc": "rating",
        "rating_desc": "-rating",
        "date_asc": "created_at",
        "date_desc": "-created_at",
    }
    reviews = reviews.order_by(sort_map.get(sort, "-created_at"))

    # 📄 Pagination
    paginator = Paginator(reviews, 10)
    paginated = paginator.get_page(page)

    review_data = [
        {
            "id": r.id,
            "product": r.product.title,
            "reviewer": r.author.username if r.author else r.email,
            "rating": r.rating,
            "review_title": r.review_title,
            "created_at": r.created_at.strftime("%Y-%m-%d %H:%M"),
        } for r in paginated
    ]

    return render(request, "Admin/reviews/ReviewList", {
        "reviews": review_data,
        "pagination": {
            "page": paginated.number,
            "has_next": paginated.has_next(),
            "has_prev": paginated.has_previous(),
            "total_pages": paginator.num_pages,
        },
        "filters": {
            "search": search,
            "rating": rating,
            "start_date": start_date,
            "end_date": end_date,
            "sort": sort,
        },
    })

@staff_member_required
def edit_review(request, review_id):
    require_staff(request.user)
    review = get_object_or_404(Review, pk=review_id)

    if request.method == 'POST':
        data = request.POST

        review.review_title = data.get('review_title')
        review.review_description = data.get('review_description')
        review.comment = data.get('comment')
        review.email = data.get('email')
        review.age = data.get('age')
        review.skin_type = data.get('skin_type')
        review.rating = data.get('rating')
        review.concerns = data.getlist('concerns[]') if 'concerns[]' in data else []

        review.save()
        return redirect('/admin/reviews')

    return render(request, 'Admin/reviews/ReviewEdit', {
        'review': {
            'id': review.id,
            'review_title': review.review_title,
            'review_description': review.review_description,
            'comment': review.comment,
            'email': review.email,
            'age': review.age or '',
            'skin_type': review.skin_type or '',
            'rating': review.rating,
            'concerns': review.concerns or [],
            'product': {
                'id': review.product.id,
                'title': review.product.title
            },
        }
    })

@staff_member_required
def review_delete_view(request, id):
    require_staff(request.user)
    review = get_object_or_404(Review, pk=id)
    review.delete()
    #flash success message
    messages.success(request, 'Review deleted successfully.')

    return redirect('/admin/reviews')

@staff_member_required
def review_detail(request, review_id):
    require_staff(request.user)
    review = get_object_or_404(Review, pk=review_id)
    media_files = review.media_files.all()

    return render(request, 'Admin/reviews/ReviewDetail', {
        'review': {
            'id': review.id,
            'product_title': review.product.title,
            'author': review.author.username if review.author else review.email,
            'rating': review.rating,
            'review_title': review.review_title,
            'review_description': review.review_description,
            'comment': review.comment,
            'age': review.age,
            'skin_type': review.skin_type,
            'concerns': review.concerns,
            'created_at': review.created_at.strftime('%Y-%m-%d %H:%M'),
            'media_files': [
                {
                    'id': media.id,
                    'file_url': media.file.url,
                    'uploaded_at': media.uploaded_at.strftime('%Y-%m-%d %H:%M')
                } for media in media_files
            ],
        }
    })

@staff_member_required
@require_POST
def upload_review_media(request, review_id):
    require_staff(request.user)
    review = get_object_or_404(Review, pk=review_id)
    files = request.FILES.getlist('media')

    uploaded_files = []
    for f in files:
        media = ReviewMedia.objects.create(review=review, file=f)
        uploaded_files.append({
            'id': media.id,
            'file_url': media.file.url,
            'file_name': media.file.name,
            'uploaded_at': media.uploaded_at.strftime('%Y-%m-%d %H:%M'),
        })

    return JsonResponse({'uploaded': uploaded_files})


@staff_member_required
def delete_review_media(request, media_id):
    require_staff(request.user)
    media = get_object_or_404(ReviewMedia, pk=media_id)
    media.delete()
    return JsonResponse({'success': True})


@method_decorator(csrf_exempt, name='dispatch')
class ProductGroupListView(View):
    def dispatch(self, request, *args, **kwargs):
        require_staff(request.user)
        return super().dispatch(request, *args, **kwargs)
    def get(self, request):
        groups = ProductGroup.objects.select_related().order_by('-id')
        data = [{
            "id": g.id,
            "title": g.title,
            "slug": g.slug,
            "description": g.description,
            "video_url": request.build_absolute_uri(g.product_video.url) if g.product_video else None
        } for g in groups]
        return render(request, "Admin/products/ProductGroups", {"groups": data})


@method_decorator(csrf_exempt, name='dispatch')
class ProductGroupCreateView(View):
    def dispatch(self, request, *args, **kwargs):
        require_second_admin(request.user)
        return super().dispatch(request, *args, **kwargs)
    def get(self, request):
        categories = Category.objects.values('id', 'name')
        return render(request, "Admin/products/CreateProductGroup", {"categories": list(categories)})

    def post(self, request):
        title = request.POST.get("title")
        description = request.POST.get("description")
        introduction = request.POST.get("introduction")
        video = request.FILES.get("product_video")


        ProductGroup.objects.create(
            title=title,
            slug=slugify(title),
            description=description,
            introduction=introduction,
            product_video=video
        )
        messages.success(request, "Product group created successfully")
        return redirect("/admin/product-groups/")


@method_decorator(csrf_exempt, name='dispatch')
class ProductGroupEditView(View):
    def dispatch(self, request, *args, **kwargs):
        require_staff(request.user)
        return super().dispatch(request, *args, **kwargs)
    def get(self, request, pk):
        group = get_object_or_404(ProductGroup, pk=pk)
        categories = Category.objects.values('id', 'name')
        return render(request, "Admin/products/EditProductGroup", {
            "group": {
                "id": group.id,
                "title": group.title,
                "description": group.description,
                "introduction": group.introduction,
                "category_id": group.category.id,
                "video_url": request.build_absolute_uri(group.product_video.url) if group.product_video else None
            },
            "categories": list(categories)
        })

    def post(self, request, pk):
        group = get_object_or_404(ProductGroup, pk=pk)
        group.title = request.POST.get("title")
        group.slug = slugify(group.title)
        group.description = request.POST.get("description")
        group.introduction = request.POST.get("introduction")
        category_id = request.POST.get("category")
        group.category = get_object_or_404(Category, id=category_id)

        if request.FILES.get("product_video"):
            group.product_video = request.FILES.get("product_video")

        group.save()
        messages.success(request, "Product group updated successfully")
        return redirect("/admin/product-groups/")

@method_decorator(csrf_exempt, name='dispatch')
class ProductGroupDetailView(View):
    def dispatch(self, request, *args, **kwargs):
        require_second_admin(request.user)
        return super().dispatch(request, *args, **kwargs)
    def get(self, request, pk):
        group = get_object_or_404(ProductGroup, pk=pk)
        related_products = Product.objects.filter(group=group).select_related("category", "seller")

        return render(request, "Admin/products/ProductGroupDetail", {
            "group": {
                "id": group.id,
                "title": group.title,
                "description": group.description,
                "introduction": group.introduction,
                "video_url": request.build_absolute_uri(group.product_video.url) if group.product_video else None,
                "category_name": group.category.name,
            },
            "products": [{
                "id": p.id,
                "title": p.title,
                "price": float(p.price),
                "stock_quantity": p.stock_quantity,
                "seller": p.seller.username,
                "category": p.category.name,
                "created_at": p.created_at.strftime('%Y-%m-%d'),
            } for p in related_products],
        })

@method_decorator(csrf_exempt, name='dispatch')
class ProductGroupDeleteView(View):
    def dispatch(self, request, *args, **kwargs):
        require_second_admin(request.user)
        return super().dispatch(request, *args, **kwargs)
    def post(self, request, pk):
        group = get_object_or_404(ProductGroup, pk=pk)
        group.delete()
        messages.success(request, "Product group deleted successfully")
        return redirect("/admin/product-groups/")


method_decorator(csrf_exempt, name='dispatch')
@require_http_methods(["GET"])
def product_video_list(request):
    videos = ProductVideo.objects.select_related('product').all()
    return render(request, "Admin/products/ProductVideoList", {
        "videos": [
            {
                "id": v.id,
                "product_title": v.product.title if v.product else None,
                "video": v.video.url if v.video else None,
                "alt": v.alt
            }
            for v in videos
        ]
    })


@require_http_methods(["GET", "POST"])
def product_video_create(request):
    if request.method == "GET":
        products = Product.objects.all().values("id", "title")
        return render(request, "Admin/products/ProductVideoCreate", {
            "products": list(products)
        })

    data = request.POST
    video_file = request.FILES.get("video")

    ProductVideo.objects.create(
        product_id=data.get("product"),
        video=video_file,
        alt=data.get("alt", "")
    )
    return redirect("/admin/product-videos/")


@require_http_methods(["GET", "POST"])
def product_video_edit(request, pk):
    video = get_object_or_404(ProductVideo, pk=pk)

    if request.method == "GET":
        products = Product.objects.all().values("id", "title")
        return render(request, "Admin/products/ProductVideoEdit", {
            "video": {
                "id": video.id,
                "product": video.product.id if video.product else "",
                "alt": video.alt,
                "video_url": video.video.url if video.video else None
            },
            "products": list(products)
        })

    data = request.POST
    video.product_id = data.get("product")
    video.alt = data.get("alt", "")

    if "video" in request.FILES:
        video.video = request.FILES["video"]

    video.save()
    return redirect("/admin/product-videos/")