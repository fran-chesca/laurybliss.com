# accounts/views/admin_user_views.py
from django.shortcuts import get_object_or_404, redirect

from allauth.account.models import EmailAddress
import json
from django.core.paginator import Paginator
from django.db.models import Q
from django.contrib.auth import get_user_model
import json
from django.shortcuts import get_object_or_404
from django.contrib import messages
from django.contrib.auth.hashers import make_password

from inertia import render
from users.models import Order, Wishlist, Wallet, Transaction, Message, Notification, Product

User = get_user_model()

def admin_user_detail(request, pk):
    user = get_object_or_404(User, pk=pk)

    # Orders
    orders = list(
        user.orders.all()
        .values("id", "order_number", "status", "total_price", "order_date")
    )

    # Wishlist (handle images safely)
    wishlist_items = []
    wishlists = Wishlist.objects.filter(user=user).select_related("product")
    for wl in wishlists:
        product = wl.product
        image_url = None
        if hasattr(product, "images") and product.images.exists():
            image_url = product.images.first().file.url
        wishlist_items.append({
            "id": product.id,
            "title": product.title,
            "price": str(wl.price_at_addition),
            "image": image_url
        })

    # Wallet & Transactions
    wallet_data = None
    transactions_data = []
    if hasattr(user, "wallet"):
        wallet_data = {
            "balance": str(user.wallet.balance)
        }
        transactions_data = list(
            user.wallet.transactions.all()
            .values("id", "amount", "transaction_type", "timestamp", "description")
        )

    # Messages
    messages_data = list(
        user.received_messages.all()
        .values("id", "sender__username", "subject", "timestamp", "is_read")
    )

    # Notifications
    notifications_data = list(
        user.notification_set.all()
        .values("id", "message", "link", "is_read", "created_at")
    )

    # Prepare user data
    user_data = {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "full_name": user.full_name,
        "phone": user.phone,
        "gender": user.gender,
        "date_of_birth": user.date_of_birth.isoformat() if user.date_of_birth else None,
        "country": user.country,
        "address": user.address,
        "profile_picture": user.profile_picture.url if user.profile_picture else None
    }

    return render(request, "Admin/users/UserDetail", {
        "user": user_data,
        "orders": orders,
        "wishlist": wishlist_items,
        "wallet": wallet_data,
        "transactions": transactions_data,
        "messages": messages_data,
        "notifications": notifications_data
    })
# LIST USERS
def admin_users_list(request):
    search_query = request.GET.get("search", "")
    status_filter = request.GET.get("status", "")

    users = User.objects.all()

    if search_query:
        users = users.filter(
            Q(username__icontains=search_query) |
            Q(email__icontains=search_query) |
            Q(full_name__icontains=search_query)
        )

    if status_filter:
        users = users.filter(is_active=(status_filter == "active"))

    paginator = Paginator(users.order_by("-id"), 10)
    page_number = request.GET.get("page", 1)
    page_obj = paginator.get_page(page_number)

    data = {
        "users": [
            {
                "id": u.id,
                "username": u.username,
                "email": u.email,
                "full_name": u.full_name,
                "is_active": u.is_active,
                "profile_picture": u.profile_picture.url if u.profile_picture else None,
            }
            for u in page_obj
        ],
        "pagination": {
            "has_next": page_obj.has_next(),
            "has_previous": page_obj.has_previous(),
            "num_pages": paginator.num_pages,
            "current_page": page_obj.number,
        },
        "filters": {
            "search": search_query,
            "status": status_filter,
        },
    }

    return render(request, "Admin/users/Users", data)
# CREATE USER
def admin_user_create(request):
    if request.method == "POST":
        # Get form data depending on request type
        data = (
            json.loads(request.body.decode("utf-8"))
            if request.content_type == "application/json"
            else request.POST
        )

        username = data.get("username")
        email = data.get("email", "")
        password1 = data.get("password")
        password2 = data.get("password2")

        # Validate fields
        errors = {}
        if not username:
            errors["username"] = "Username is required."
        if not password1:
            errors["password"] = "Password is required."
        if password1 != password2:
            errors["password2"] = "Passwords do not match."

        if errors:
            return render(request, "Admin/users/CreateUser", props={"errors": errors, "data": data})

        # Create user
        user = User.objects.create(
            username=username,
            email=email,
            is_active=True,
            password=make_password(password1)
        )

        # Mark email as verified if provided
        if email:
            EmailAddress.objects.create(user=user, email=email, verified=True, primary=True)

        messages.success(request, "User created successfully")
        return redirect("admin_users_list")

    # GET request — render empty form
    return render(request, "Admin/users/CreateUser", props={})
# EDIT USER



def admin_user_edit(request, pk):
    user = get_object_or_404(User, pk=pk)

    if request.method in ["POST", "PATCH"]:
        # Handle JSON or form data
        if request.content_type == "application/json":
            data = json.loads(request.body)
            files = {}
        else:
            data = request.POST.dict()
            files = request.FILES

        # Update fields
        user.username = data.get('username', user.username)
        user.email = data.get('email', user.email)
        user.full_name = data.get('full_name', user.full_name)
        user.phone = data.get('phone', user.phone)
        user.gender = data.get('gender', user.gender)
        user.date_of_birth = data.get('date_of_birth') or None
        user.country = data.get('country', user.country)
        user.address = data.get('address', user.address)

        # Handle password change
        if data.get('password'):
            user.password = make_password(data.get('password'))

        # Handle profile picture upload
        if 'profile_picture' in files:
            user.profile_picture = files['profile_picture']

        user.save()

        if request.content_type == "application/json":
            return render(request, "Admin/users/EditUser", {"user": user_to_dict(user)})
        else:
            messages.success(request, "User updated successfully")
            return redirect('admin_users_list')

    return render(request, "Admin/users/EditUser", {
        "user": user_to_dict(user)
    })


def user_to_dict(user):
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "full_name": user.full_name,
        "phone": user.phone,
        "gender": user.gender,
        "date_of_birth": user.date_of_birth.isoformat() if user.date_of_birth else None,
        "country": user.country,
        "address": user.address,
        "profile_picture": user.profile_picture.url if user.profile_picture else None,
    }

# DELETE USER
def admin_user_delete(request, pk):
    user = get_object_or_404(User, pk=pk)
    user.delete()
    messages.success(request, "User deleted successfully")
    return redirect('admin_users_list')


