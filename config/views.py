# config/views.py

from inertia import render
from config.utils import render as utils_render  # our helper that injects `auth`
from django.views.generic import TemplateView
from django.contrib.auth import logout
from django.contrib.admin.views.decorators import staff_member_required
from .permissions import require_superuser, require_second_admin, require_staff
from django.core.paginator import Paginator

from django.views.decorators.http import require_POST
from django.db.models.functions import TruncMonth, TruncDate
from django.db.models import Count, Sum,Prefetch,Q

from product.models import Product, Category, Review
from transactions.models import Transaction
from users.models import User
from django.utils import timezone
from django.views import View
from django.http import JsonResponse,  HttpResponseNotAllowed


from datetime import timedelta
from django.shortcuts import redirect
from django.shortcuts import get_object_or_404
from django.urls import reverse
from django.db import transaction
from django import forms

from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.views.decorators.csrf import csrf_protect
import json
from django.http import JsonResponse
from django.middleware.csrf import get_token
import os
import requests
from django.db import connection

def home(request):
    def serialize(prod):
        img_url = prod.images.first().image.url if prod.images.exists() else ''
        return {
            'id': prod.id,
            'title': prod.title,
            'slug': prod.slug,
            'price': float(prod.price),
            'image': img_url,
        }

    # 1. Annotate and filter first
    best_products_qs = (
        Product.objects
        .annotate(order_count=Count('transactions'))
        .filter(order_count__gt=0)
        .order_by('-order_count')
    )

    # 4. Get the IDs of products that match max_orders
    best_ids = list(best_products_qs[:10].values_list('id', flat=True))


    # 2) Define what's "new"
    new_threshold = timezone.now() - timedelta(days=30)

    # 3) Highlighted Products
    highlighted_qs = (
        Product.objects
        .filter(images__isnull=False)
        .distinct()
        .prefetch_related('images', 'reviews', 'category')
    )

    highlighted_products = []
    all_flat_products = []

    for p in highlighted_qs:
        urls = [img.image.url for img in p.images.all()]
        is_new = p.created_at >= new_threshold if p.created_at else False
        is_best = p.id in best_ids

        product_data = {
            'id': p.id,
            'slug': p.slug,
            'title': p.title,
            'image1': urls[0] if urls else '',
            'image2': urls[1] if len(urls) > 1 else (urls[0] if urls else ''),
            'images': urls,
            'price': float(p.price),
            'original_price': float(p.original_price) if p.original_price else None,
            'reviews_count':  p.reviews.count(),
            'save_amount':    p.save_amount,
            'is_best': is_best,
            'is_new': is_new,
            'stock_quantity': getattr(p, 'stock_quantity', 0),
            'is_in_stock': getattr(p, 'stock_quantity', 0) > 0,
            'category': {
                'name': p.category.name,
                'parent': p.category.parent.name if p.category and p.category.parent else None,
            } if p.category else None
        }
        highlighted_products.append(product_data)
        all_flat_products.append(p)


    # 4) First 3 subcategories in the system
    subcats = Category.objects.exclude(parent__isnull=True).order_by('id')[:3]

    products_by_category = {
        'Subcategories': {}
    }

    all_products_list = []

    for subcat in subcats:
        products = Product.objects.filter(category=subcat).prefetch_related('images', 'reviews', 'category')

        product_list = []
        for p in products:
            urls = [img.image.url for img in p.images.all()]
            is_best = p.id in best_ids
            is_new = p.created_at >= new_threshold if p.created_at else False
            product_data = {
                'id': p.id,
                'slug': p.slug,
                'title': p.title,
                'image_url': urls[0] if urls else '',
                'hover_image_url': urls[1] if len(urls) > 1 else (urls[0] if urls else ''),
                'images': urls,
                'price': float(p.price),
                'original_price': float(p.original_price) if p.original_price else None,
                'reviews_count': p.reviews.count(),
                'save_amount': p.save_amount,
                'is_new': is_new,
                'is_best': is_best,
                'stock_quantity': getattr(p, 'stock_quantity', 0),
                'is_in_stock': getattr(p, 'stock_quantity', 0) > 0,
                'category': {
                    'name': p.category.name,
                    'parent': p.category.parent.name if p.category and p.category.parent else None,
                } if p.category else None,
            }
            product_list.append(product_data)
            all_products_list.append(product_data)

        products_by_category['Subcategories'][subcat.name] = product_list

    products_by_category['Subcategories']['__all__'] = all_products_list

    # 5) Related Products
    qs = Product.objects.filter(images__isnull=False).distinct().prefetch_related('category__parent', 'images')

    related_products = []
    for p in qs:
        if not p.category:
            continue
        related_products.append({
            'id': p.id,
            'title': p.title,
            'slug': p.slug,
            'category': {
                'name': p.category.name,
                'parent': p.category.parent.name if p.category.parent else None,
            },
            'images': [img.image.url for img in p.images.all()],
            'price': float(p.price),
            'original_price': float(p.original_price) if p.original_price else None,
            'image_url': p.images.first().image.url if p.images.exists() else '',
        })

    # 6) All categories
    all_categories = Category.objects.prefetch_related('children').all()

    category_data = []
    for cat in all_categories:
        category_data.append({
            'id': cat.id,
            'name': cat.name,
            'category_image': cat.category_image.url if cat.category_image else '',
            'parent_id': cat.parent.id if cat.parent else None,
        })

    return render(request, 'Home', {
        'highlightedProducts': highlighted_products,
        'productsByCategory': products_by_category,
        'relatedProducts': related_products,
        'categories': category_data,
    })



class MegaMenuView(View):
    def get(self, request):
        try:

            categories = Category.objects.filter(
                parent__isnull=True
            ).prefetch_related(
                Prefetch('children', queryset=Category.objects.all())
            )[:10]  # Limit for demo

            products = Product.objects.filter(
                category__isnull=False
            ).select_related('category')[:12]

            return JsonResponse({
                'status': 'success',
                'categories': [
                    {
                        'id': c.id,
                        'name': c.name,
                        'is_parent': True,
                        'product_count': c.children.count(),
                        'children': [
                            {
                                'id': child.id,
                                'name': child.name,
                                'is_parent': False,
                                'product_count': child.product_set.count()
                            }
                            for child in c.children.all()
                        ]
                    }
                    for c in categories
                ],
                'products_by_category': {
                    # Group products by category name
                }
            })
        except Exception as e:
            return JsonResponse({
                'status': 'error',
                'message': str(e)
            }, status=500)


@require_POST
def custom_logout(request):
    """
    Log out the user and redirect to home.
    """
    logout(request)
    return redirect('/')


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
        ctx['auth'] = {
            'user': user.is_authenticated and {
                'username': user.username,
            }
        }
        return ctx

def about(request):
    return render(request, 'About')

def contact(request):
    return render(request, 'Contact')

def maya(request):
    return render(request, 'Maya')

def checkout(request):
    if request.method == "GET":
        # Render checkout page
        return render(request, "CheckoutSection", {
            "user": {
                "first_name": request.user.first_name,
                "last_name": request.user.last_name,
                "email": request.user.email,
                "phone": getattr(request.user, 'phone', ''),
                "country": getattr(request.user, 'country', ''),
            }
        })

    if request.method == "POST":
        try:
            data = json.loads(request.body)
            shipping = data.get('shipping', {})
            items = data.get('items', [])

            # Validate input
            if not shipping.get('current_address') or not shipping.get('city'):
                return JsonResponse({"error": "Address and city are required."}, status=400)

            if not items:
                return JsonResponse({"error": "No items in order."}, status=400)

            # Loop through cart items and create transactions
            for item in items:
                product_id = item.get('id')
                quantity = int(item.get('quantity', 1))
                product = Product.objects.get(id=product_id)
                total_amount = product.price * quantity

                Transaction.objects.create(
                    buyer=request.user,
                    product=product,
                    quantity=quantity,
                    total_amount=total_amount,
                    current_address=shipping['current_address'],
                    city=shipping['city'],
                    email=request.user.email,
                    phone=getattr(request.user, 'phone', ''),
                    country=getattr(request.user, 'country', '')
                )

            return JsonResponse({"success": True})
        except Exception as e:
            return JsonResponse({"error": str(e)}, status=500)


def admin_dashboard(request):
    require_staff(request.user)

    if not request.user.is_authenticated or not request.user.is_staff:
        props = {
            "message": "You do not have access to this page. If you need access, contact an administrator.",
            # optionally pass the home url
            "home_url": "/",
        }
        # Use render(...) then set status code to 403 to be explicit.
        resp = render(request, "Admin/AccessDenied", props)
        resp.status_code = 403
        return resp

    user = request.user

    data = {
        "user": {
            "username": user.username,
            "email": user.email,
            "role": getattr(user, "role", "staff"),
            "avatar": f"https://ui-avatars.com/api/?name={user.username}"
        },

        "total_products": Product.objects.count(),
        "total_users": User.objects.count(),
        "total_orders": Transaction.objects.count(),
        "total_revenue": Transaction.objects.aggregate(total=Sum("total_amount"))["total"] or 0,

        "monthly_orders": list(
            Transaction.objects
            .annotate(month=TruncMonth("created_at"))
            .values("month")
            .annotate(order_count=Count("id"), revenue=Sum("total_amount"))
            .order_by("month")
        ),

        "top_products": list(
            Product.objects
            .annotate(units_sold=Sum("transactions__quantity"))
            .values("title", "units_sold")
            .order_by("-units_sold")[:5]
        ),

        "stock_distribution": list(
            Product.objects
            .values("title", "stock_quantity")
            .order_by("-stock_quantity")[:5]
        ),

        "user_roles": list(
            User.objects
            .values("role")
            .annotate(count=Count("id"))
        ),

        "recent_orders": list(
            Transaction.objects
            .select_related("product", "buyer")
            .order_by("-created_at")[:5]
            .values("id", "product__title", "buyer__username", "quantity", "total_amount", "status", "created_at")
        )
    }

    return render(request, "Admin/Dashboard", data)

@staff_member_required
def analytics_view(request):
    # Revenue per product
    revenue_per_product = list(
        Product.objects
        .annotate(total_revenue=Sum('transactions__total_amount'))
        .values('title', 'total_revenue')
        .order_by('-total_revenue')[:10]
    )

    # Orders per user
    orders_per_user = list(
        User.objects
        .annotate(order_count=Count('transaction'))
        .values('username', 'order_count')
        .order_by('-order_count')[:10]
    )

    # Transaction per day
    daily_transactions = list(
        Transaction.objects
        .annotate(day=TruncDate('created_at'))
        .values('day')
        .annotate(order_count=Count('id'), revenue=Sum('total_amount'))
        .order_by('day')
    )

    return render(request, "Admin/Analytics", {
        "revenue_per_product": revenue_per_product,
        "orders_per_user": orders_per_user,
        "daily_transactions": daily_transactions,
    })

@staff_member_required
def sales_view(request):
    total_revenue = Transaction.objects.aggregate(total=Sum('total_amount'))['total'] or 0
    context = {'total_revenue': total_revenue}
    return render(request, 'Admin/Sales', context)

@staff_member_required
def customer_list_view(request):
    if not request.user.is_superuser:
        return render(request, 'Admin/access_denied')
    # Fetch non-staff users
    customers_qs = (
        User.objects
        .filter(is_staff=False)
        .order_by('-date_joined')
        .values(
            'id',
            'username',
            'email',
            'country',
            'role',
            'is_approved',
            'date_joined',
        )
    )

    # Format date_joined
    customers = [
        {
            **c,
            'date_joined': c['date_joined'].strftime('%Y-%m-%d %H:%M'),
        }
        for c in customers_qs
    ]

    return render(
        request,
        'Admin/Customers',
        { 'customers': customers }
    )

@staff_member_required
def warehouse_view(request):
    search = request.GET.get("search", "").strip()
    min_stock = request.GET.get("min_stock", "").strip()
    page = int(request.GET.get("page", 1))

    stock_items_qs = Product.objects.values("id", "title", "stock_quantity")

    if search:
        stock_items_qs = stock_items_qs.filter(title__icontains=search)

    if min_stock.isdigit():
        stock_items_qs = stock_items_qs.filter(stock_quantity__gte=int(min_stock))

    stock_items_qs = stock_items_qs.order_by("-stock_quantity")

    paginator = Paginator(stock_items_qs, 10)
    paginated_qs = paginator.get_page(page)

    pagination = {
        "page": paginated_qs.number,
        "total_pages": paginator.num_pages,
        "has_next": paginated_qs.has_next(),
        "has_prev": paginated_qs.has_previous(),
    }

    return render(
        request,
        "Admin/Warehouse",
        {
            "stock_items": list(paginated_qs),
            "pagination": pagination,
            "filters": {
                "search": search,
                "min_stock": min_stock,
            }
        }
    )

@staff_member_required
def reports_view(request):
    from product.models import Product
    from transactions.models import Transaction
    from django.db.models import Sum, Count

    top_products = (
        Product.objects
        .annotate(units_sold=Sum('transactions__quantity'))
        .values('id', 'title', 'units_sold')
        .order_by('-units_sold')[:10]
    )

    transaction_summary = (
        Transaction.objects
        .values('status')
        .annotate(count=Count('id'))
    )

    total_revenue = (
            Transaction.objects
            .aggregate(revenue=Sum('total_amount'))['revenue'] or 0
    )

    return render(request, 'Admin/Reports', {
        'top_products': list(top_products),
        'transaction_summary': list(transaction_summary),
        'total_revenue': float(total_revenue)
    })

@staff_member_required
def message_list_view(request):
    # if implementing messaging, otherwise stub
    messages = []
    return render(request, 'Admin/Messages', {'messages': messages})

@staff_member_required
def sales_view(request):
    monthly_sales = list(
        Transaction.objects
        .annotate(month=TruncMonth("created_at"))
        .values("month")
        .annotate(order_count=Count("id"), revenue=Sum("total_amount"))
        .order_by("month")
    )

    top_selling = list(
        Product.objects
        .annotate(units_sold=Sum("transactions__quantity"))
        .values("title", "units_sold")
        .order_by("-units_sold")[:10]
    )

    total_revenue = Transaction.objects.aggregate(total=Sum("total_amount"))["total"] or 0
    total_orders = Transaction.objects.count()

    return render(request, "Admin/Sales", {
        "monthly_sales": monthly_sales,
        "top_selling": top_selling,
        "total_revenue": total_revenue,
        "total_orders": total_orders,
    })

@staff_member_required
def product_create_view(request):
    from product.models import Category, Product
    if request.method == 'POST':
        data = request.POST
        Product.objects.create(
            seller=request.user,
            title=data.get('title'),
            description=data.get('description'),
            price=data.get('price'),
            original_price=data.get('original_price') or None,
            stock_quantity=data.get('stock_quantity'),
            category_id=data.get('category')
        )
        return redirect('admin_products')
    else:
        categories = Category.objects.all().values('id', 'name')
        return render(request, 'Admin/ProductCreate', {
            'categories': list(categories),
            'user': {
                'username': request.user.username,
                'role': request.user.role,
                'avatar': None,
            }
        })

@staff_member_required
def edit_product(request, product_id):
    """
    - superuser & role=='admin' can edit all fields.
    - role=='staff' can only edit stock_quantity.
    """
    product = get_object_or_404(Product, pk=product_id)

    # 1) Full-edit path for superuser & second-in-command
    if request.user.is_superuser or request.user.role == 'admin':
        if request.method == 'POST':
            data = request.POST
            product.title = data.get('title')
            product.description = data.get('description')
            product.price = data.get('price')
            product.original_price = data.get('original_price') or None
            product.stock_quantity = data.get('stock_quantity')
            product.category_id = data.get('category')
            product.save()
            return redirect('/admin/products')

        # GET → render full edit form
        categories = Category.objects.all().values('id', 'name')
        return render(request, 'Admin/ProductEdit', {
            'product': {
                'id': product.id,
                'title': product.title,
                'description': product.description,
                'price': str(product.price),
                'original_price': str(product.original_price) if product.original_price else '',
                'stock_quantity': product.stock_quantity,
                'category': product.category.id,
            },
            'categories': list(categories)
        })

    # 2) Staff-only path: they get here only if not admin/superuser
    require_staff(request.user)

    if request.method == 'POST':
        # Only update stock_quantity
        new_stock = request.POST.get('stock_quantity')
        product.stock_quantity = new_stock
        product.save()
        return redirect('admin/warehouse/')  # your warehouse listing view name

    # GET → render stock-only form
    return render(request, 'Admin/EditStockOnly', {
        'product': product
    })



@csrf_protect
@staff_member_required
def create_any_user(request):
    require_superuser(request.user)

    errors = {}

    if request.method == 'POST':
        data = request.POST
        is_superuser = data.get('is_superuser', 'false') == 'true'
        is_approved = data.get('is_approved', 'true') == 'true'

        # Required fields validation
        required_fields = ['username', 'email', 'password', 'password_confirmation']
        for field in required_fields:
            if not data.get(field):
                errors[field] = f"{field.replace('_', ' ').title()} is required"

        # Only validate if no errors yet
        if not errors.get('password') and data.get('password'):
            # Password match validation
            if data['password'] != data['password_confirmation']:
                errors['password'] = "Passwords do not match"

            # Password strength validation
            else:
                try:
                    validate_password(data['password'])
                except ValidationError as e:
                    errors['password'] = '; '.join(e.messages)

        # Check existing users
        if not errors.get('username') and User.objects.filter(username=data['username']).exists():
            errors['username'] = "Username already exists"

        if not errors.get('email') and User.objects.filter(email=data['email']).exists():
            errors['email'] = "Email already exists"

        if not errors:
            try:
                with transaction.atomic():
                    user = User.objects.create_user(
                        username=data['username'],
                        email=data['email'],
                        password=data['password'],
                        is_staff=True,
                        is_superuser=is_superuser,
                        role=data.get('role', 'admin'),
                        is_approved=is_approved
                    )
                return redirect('/admin/users/')  # Trailing slash here too
            except Exception as e:
                errors['general'] = f"Error creating user: {str(e)}"

    return render(request, 'Admin/CreateUser', {
        'errors': errors
    })

@staff_member_required
def list_users(request):
    """
    Inertia-friendly list of staff/admin users for `/admin/users`.
    Accessible *only* to the real superuser (require_superuser).
    Supports ?search=...&page=...
    """

    if not request.user.is_superuser:
        return render(request, 'Admin/access_denied')
    # --- filters ---
    search = request.GET.get('search', '').strip()
    page = request.GET.get('page', '1')

    # Base queryset: only staff users (admins & staff)
    qs = User.objects.filter(is_staff=True).order_by('-date_joined')

    if search:
        qs = qs.filter(Q(username__icontains=search) | Q(email__icontains=search))

    # --- pagination ---
    per_page = 15
    paginator = Paginator(qs, per_page)
    try:
        page_number = int(page)
    except (TypeError, ValueError):
        page_number = 1

    page_obj = paginator.get_page(page_number)

    users = []
    for u in page_obj.object_list:
        users.append({
            'id': u.id,
            'username': u.username,
            'email': u.email,
            'role': getattr(u, 'role', None),
            'is_approved': bool(getattr(u, 'is_approved', False)),
            'is_superuser': bool(u.is_superuser),
            'date_joined': u.date_joined.isoformat() if getattr(u, 'date_joined', None) else None,
        })

    props = {
        'users': users,
        'pagination': {
            'page': page_obj.number,
            'total_pages': paginator.num_pages,
            'has_next': page_obj.has_next(),
            'has_prev': page_obj.has_previous(),
        },
        'filters': {'search': search},
        'auth': {
            'user': {
                'id': request.user.id,
                'username': request.user.username,
                'role': getattr(request.user, 'role', None),
                'is_superuser': request.user.is_superuser,
            }
        },
        'csrf': get_token(request),
    }

    return render(request, 'Admin/UsersList', props)

@staff_member_required
class UserUpdateForm(forms.ModelForm):
    """
    ModelForm used only server-side to validate incoming POST data.
    We do NOT send this form instance to the frontend props.
    """
    class Meta:
        model = User
        fields = ("username", "email", "role", "is_approved")

    def clean_username(self):
        username = self.cleaned_data.get("username", "").strip()
        if not username:
            raise forms.ValidationError("Username cannot be empty.")
        return username

    def clean_email(self):
        email = self.cleaned_data.get("email", "").strip()
        if not email:
            raise forms.ValidationError("Email cannot be empty.")
        return email

@staff_member_required
def edit_user(request, user_id):
    """
    GET  -> return Inertia props (serializable) for user edit page
    POST -> update user; on validation errors return JSON 422
    """
    require_superuser(request.user)  # only superuser touches users

    target = get_object_or_404(User, pk=user_id)

    if request.method == "POST":
        # Support both application/x-www-form-urlencoded and application/json
        if request.content_type == "application/json":
            try:
                post_data = json.loads(request.body.decode("utf-8"))
            except Exception:
                post_data = {}
        else:
            post_data = request.POST.copy()

        # Make a mutable QueryDict-like mapping for ModelForm
        # If using dict (from JSON), the ModelForm will accept it directly.
        form = UserUpdateForm(post_data, instance=target)

        if form.is_valid():
            with transaction.atomic():
                u = form.save(commit=False)
                # Ensure is_staff matches role for admin/staff
                if getattr(u, "role", None) in ("admin", "staff"):
                    u.is_staff = True
                else:
                    u.is_staff = False
                # Do not allow accidental superuser creation here:
                u.is_superuser = u.is_superuser or False
                u.save()
            # On success, redirect back to users list (Inertia will follow)
            return redirect(reverse("list_users"))
        else:
            errors = {k: list(v) for k, v in form.errors.items()}
            resp = JsonResponse({"errors": errors}, status=422)
            # This header is required so the Inertia client accepts the response
            resp["X-Inertia"] = "true"
            return resp


    # GET: return props expected by your React page
    props = {
        "user": {
            "id": target.id,
            "username": target.username,
            "email": target.email,
            "role": getattr(target, "role", None),
            "is_approved": bool(getattr(target, "is_approved", False)),
        },
        "auth": {
            "user": {
                "id": request.user.id,
                "username": request.user.username,
                "role": getattr(request.user, "role", None),
                "is_superuser": bool(request.user.is_superuser),
            }
        },
        "submitUrl": reverse("edit_user", kwargs={"user_id": target.id}),
        "deleteUrl": reverse("delete_user", kwargs={"user_id": target.id}),
        # UI permissions (frontend uses these to enable/disable role selector, approve box)
        "can_change_role": True,
        "can_approve": True,
        "can_delete": True,
    }

    return render(request, "Admin/UserEdit", props)


@staff_member_required
def delete_user(request, user_id):
    """
    Handle deletion of a user. Only superuser can delete.
    Accepts POST (preferably with _method='delete' from client).
    On success redirect to users list.
    """
    require_superuser(request.user)

    if request.method != "POST":
        return HttpResponseNotAllowed(["POST"])

    target = get_object_or_404(User, pk=user_id)

    # Safety: don't allow deleting a superuser account from this route
    if target.is_superuser:
        resp = JsonResponse(
            {"errors": {"non_field_errors": ["Cannot delete an actual superuser."]}},
            status=422,
        )
        resp["X-Inertia"] = "true"   # <<--- required so Inertia accepts the response
        return resp
    target.delete()
    return redirect(reverse("list_users"))


def healthz(request):
    """Health check for Django app and assistant upstream."""
    # DB check
    db_ok = True
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
            cursor.fetchone()
    except Exception:
        db_ok = False

    # Assistant upstream status
    try:
        from config.view.assistant_api import _assistant_health_url
        upstream_url = _assistant_health_url()
    except Exception:
        upstream_url = 'http://localhost:8010/healthz'
    assistant = {'url': upstream_url, 'status': 'unknown'}
    try:
        r = requests.get(upstream_url, timeout=3)
        assistant['status_code'] = r.status_code
        assistant['status'] = 'ok' if r.status_code == 200 else 'down'
    except requests.RequestException as e:
        assistant['status'] = 'down'
        assistant['error'] = str(e)

    overall_ok = db_ok and assistant['status'] == 'ok'
    return JsonResponse({
        'status': 'ok' if overall_ok else 'degraded',
        'db': 'ok' if db_ok else 'down',
        'assistant': assistant,
    }, status=200 if overall_ok else 503)

