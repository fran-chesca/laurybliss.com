# accounts/views/admin_user_views.py
from django.shortcuts import get_object_or_404, redirect
from django.contrib.admin.views.decorators import staff_member_required

from allauth.account.models import EmailAddress
from django.core.paginator import Paginator
from django.db.models import Q
from django.contrib.auth import get_user_model
from django.contrib import messages
from django.contrib.auth.hashers import make_password
import json
from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone
from django.views.decorators.http import require_http_methods, require_POST
from django.shortcuts import get_object_or_404

from users.models import SupportConversation, SupportMessage
from inertia import render
from users.models import  Wishlist, UserAuditLog
from django.views.decorators.http import require_http_methods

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
@staff_member_required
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
        "auth": {
            "user": {
                "id": request.user.id if request.user.is_authenticated else None,
                "username": getattr(request.user, 'username', None),
                "is_staff": getattr(request.user, 'is_staff', False),
                "is_superuser": getattr(request.user, 'is_superuser', False),
            },
            "permissions": {
                # Consider staff as allowed to delete by default (UX convenience)
                "can_delete": (getattr(request.user, 'is_superuser', False) or getattr(request.user, 'is_staff', False) or (request.user.has_perm('users.delete_user') if request.user.is_authenticated else False)),
                "can_change": (getattr(request.user, 'is_superuser', False) or (request.user.has_perm('users.change_user') if request.user.is_authenticated else False)),
            }
        }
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
@staff_member_required
@require_http_methods(["POST", "DELETE", "GET"])  # allow GET for fallback but prefer POST/DELETE
def admin_user_delete(request, pk):
    target = get_object_or_404(User, pk=pk)
    # Do not allow deleting self or superusers
    if target.is_superuser or (request.user.is_authenticated and target.pk == request.user.pk):
        messages.warning(request, "You cannot delete this user.")
        return redirect('admin_users_list')

    target.delete()
    try:
        UserAuditLog.objects.create(actor=request.user if request.user.is_authenticated else None,
                                    target=None, action='delete', metadata={'target_id': pk})
    except Exception:
        pass
    messages.success(request, "User deleted successfully")
    return redirect('admin_users_list')


@staff_member_required
@require_http_methods(["POST"])  # bulk delete via POST only
def admin_users_bulk_delete(request):
    """Delete multiple users by IDs. Excludes superusers and current user."""
    ids = []
    if request.content_type == 'application/json':
        try:
            payload = json.loads(request.body.decode('utf-8'))
            ids = payload.get('ids') or []
        except Exception:
            ids = []
    else:
        # Accept comma-separated 'ids' or multiple ids in POST
        raw = request.POST.getlist('ids') or request.POST.get('ids')
        if isinstance(raw, list):
            ids = raw
        elif isinstance(raw, str):
            ids = [i for i in raw.split(',') if i]

    ids = [int(i) for i in ids if str(i).isdigit()]
    qs = User.objects.filter(pk__in=ids)
    # Exclude protected
    if request.user.is_authenticated:
        qs = qs.exclude(pk=request.user.pk)
    qs = qs.exclude(is_superuser=True)

    count = qs.count()
    if count:
        ids_deleted = list(qs.values_list('pk', flat=True))
        qs.delete()
        try:
            UserAuditLog.objects.create(
                actor=request.user if request.user.is_authenticated else None,
                target=None,
                action='delete',
                metadata={'ids': ids_deleted}
            )
        except Exception:
            pass
        messages.success(request, f"{count} user(s) deleted successfully.")
    else:
        messages.info(request, "No users deleted.")

    return redirect('admin_users_list')


# SOFT DELETE / RESTORE
@staff_member_required
@require_http_methods(["POST"])  # deactivate single user
def admin_user_deactivate(request, pk):
    target = get_object_or_404(User, pk=pk)
    if target.is_superuser or (request.user.is_authenticated and target.pk == request.user.pk):
        messages.warning(request, "You cannot deactivate this user.")
        return redirect('admin_users_list')
    target.is_active = False
    target.save(update_fields=["is_active"])
    try:
        UserAuditLog.objects.create(actor=request.user if request.user.is_authenticated else None,
                                    target=target, action='deactivate', metadata={})
    except Exception:
        pass
    messages.success(request, "User deactivated.")
    return redirect('admin_users_list')


@staff_member_required
@require_http_methods(["POST"])  # restore single user
def admin_user_restore(request, pk):
    target = get_object_or_404(User, pk=pk)
    target.is_active = True
    target.save(update_fields=["is_active"])
    try:
        UserAuditLog.objects.create(actor=request.user if request.user.is_authenticated else None,
                                    target=target, action='restore', metadata={})
    except Exception:
        pass
    messages.success(request, "User restored.")
    return redirect('admin_users_list')


@staff_member_required
@require_http_methods(["POST"])  # bulk deactivate
def admin_users_bulk_deactivate(request):
    ids = request.POST.getlist('ids') or []
    if not ids and request.content_type == 'application/json':
        try:
            payload = json.loads(request.body.decode('utf-8'))
            ids = payload.get('ids') or []
        except Exception:
            ids = []
    ids = [int(i) for i in ids if str(i).isdigit()]
    qs = User.objects.filter(pk__in=ids).exclude(is_superuser=True)
    if request.user.is_authenticated:
        qs = qs.exclude(pk=request.user.pk)
    ids_list = list(qs.values_list('pk', flat=True))
    count = qs.update(is_active=False)
    if count:
        try:
            UserAuditLog.objects.create(actor=request.user if request.user.is_authenticated else None,
                                        target=None, action='deactivate', metadata={'ids': ids_list})
        except Exception:
            pass
        messages.success(request, f"{count} user(s) deactivated.")
    else:
        messages.info(request, "No users deactivated.")
    return redirect('admin_users_list')


@staff_member_required
@require_http_methods(["POST"])  # bulk restore
def admin_users_bulk_restore(request):
    ids = request.POST.getlist('ids') or []
    if not ids and request.content_type == 'application/json':
        try:
            payload = json.loads(request.body.decode('utf-8'))
            ids = payload.get('ids') or []
        except Exception:
            ids = []
    ids = [int(i) for i in ids if str(i).isdigit()]
    qs = User.objects.filter(pk__in=ids)
    ids_list = list(qs.values_list('pk', flat=True))
    count = qs.update(is_active=True)
    if count:
        try:
            UserAuditLog.objects.create(actor=request.user if request.user.is_authenticated else None,
                                        target=None, action='restore', metadata={'ids': ids_list})
        except Exception:
            pass
        messages.success(request, f"{count} user(s) restored.")
    else:
        messages.info(request, "No users restored.")
    return redirect('admin_users_list')


def _get_json_field(request, name):
    try:
        if not request.body:
            return None
        payload = json.loads(request.body.decode('utf-8'))
        return payload.get(name)
    except Exception:
        return None

def _serialize_conversation_for_admin(conv):
    return {
        'id': conv.id,
        'subject': conv.subject,
        'user': {
            'id': conv.user.id,
            'username': conv.user.username,
            'email': getattr(conv.user, 'email', None),
        },
        'status': conv.status,
        'created_at': conv.created_at.isoformat(),
        'last_activity_at': conv.last_activity_at.isoformat() if conv.last_activity_at else None,
        'messages': [
            {
                'id': m.id,
                'sender_role': m.sender_role,
                'sender_id': m.sender.id if m.sender else None,
                'sender_username': m.sender.username if m.sender else None,
                'body': m.body,
                'is_read': m.is_read,
                'created_at': m.created_at.isoformat(),
            }
            for m in conv.messages.all().order_by('created_at')
        ],
    }

@staff_member_required
@require_http_methods(["GET"])
def support_admin_view(request):
    """
    Admin GET page: lists all conversations with messages.
    Renders Inertia page 'Admin/Support'.
    """
    convs_qs = SupportConversation.objects.select_related('user').prefetch_related('messages__sender').order_by('-last_activity_at')
    convs = [_serialize_conversation_for_admin(c) for c in convs_qs]
    return render(request, "Admin/AdminSupport",
                  props={"conversations": convs,
                         "flash": request.session.pop('flash', None)}
                  )

@staff_member_required
@require_http_methods(["POST"])
def support_admin_reply(request, conv_id):
    """
    Admin posts a reply into a conversation (staff-only).
    Accepts form-encoded or JSON body with 'message'.
    Returns Inertia render for the admin page with updated data and flash.
    """
    conv = get_object_or_404(SupportConversation, pk=conv_id)
    body = request.POST.get('message') or _get_json_field(request, 'message')
    admin_user = request.user

    if not body:
        # Re-render admin list with error flash
        convs_qs = SupportConversation.objects.select_related('user').prefetch_related('messages__sender').order_by('-last_activity_at')
        convs = [_serialize_conversation_for_admin(c) for c in convs_qs]
        return render(request, "Admin/AdminSupport", props={"conversations": convs, "flash": {"error": "Message cannot be empty."}})

    # Create message
    msg = SupportMessage.objects.create(
        conversation=conv,
        sender=admin_user,
        sender_role='admin',
        body=body,
    )
    conv.last_activity_at = timezone.now()
    conv.save()

    # Optional: notify user by email (safe-fail)
    try:
        if conv.user and conv.user.email:
            send_mail(
                subject=f"[Support Reply] {conv.subject} (Conv #{conv.id})",
                message=f"Hello {conv.user.username},\n\nAn admin replied to your support conversation:\n\n{body}\n\nYou can view the reply in your account support page.",
                from_email=getattr(settings, "DEFAULT_FROM_EMAIL", settings.EMAIL_HOST_USER),
                recipient_list=[conv.user.email],
                fail_silently=True,
            )
    except Exception:
        pass

    # Re-render admin page with success flash and updated conversations
    convs_qs = SupportConversation.objects.select_related('user').prefetch_related('messages__sender').order_by('-last_activity_at')
    convs = [_serialize_conversation_for_admin(c) for c in convs_qs]
    return render(request, "Admin/AdminSupport", props={"conversations": convs, "flash": {"success": "Message sent."}})
