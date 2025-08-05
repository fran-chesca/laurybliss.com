# config/views.py

from inertia import render
from config.utils import render  # our helper that injects `auth`
from django.views.generic import TemplateView
from django.contrib.auth import logout
from django.contrib.admin.views.decorators import staff_member_required
from django.core.paginator import Paginator

from django.views.decorators.http import require_POST
from django.db.models.functions import TruncMonth, TruncDate
from django.db.models import Count, Sum,Prefetch,Q

from product.models import Product, Category, Review
from transactions.models import Transaction
from users.models import User
from django.utils import timezone
from django.views import View
from django.http import JsonResponse
from datetime import timedelta
from collections import defaultdict
from django.shortcuts import redirect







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

    # 2. Get top 10 best-selling products
    top_10_best_products = best_products_qs[:10]

    # 3. Get max order count (only from the filtered list)
    max_orders = top_10_best_products[0].order_count if top_10_best_products else 0

    # 4. Get the IDs of products that match max_orders
    best_ids = best_products_qs.filter(order_count=max_orders).values_list('id', flat=True)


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
    return redirect('Home')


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

def checkout(request):
    return render(request, 'CheckoutSection')


@staff_member_required
def admin_dashboard(request):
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
    # Fetch non-staff users
    customers_qs = (
        User.objects
        .filter(is_staff=False)
        .order_by('-date_joined')
        .values(
            'id',
            'username',
            'email',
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
    product = get_object_or_404(Product, pk=product_id)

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









