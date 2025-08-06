from inertia import render
from django.contrib.auth.decorators import login_required
from django.shortcuts import get_object_or_404, redirect
from .models import Wishlist, Wallet, Message, Notification, SupportContact
from django.views.decorators.http import require_POST
from django.contrib.auth.models import User
from product.models import Product

@login_required
def dashboard_page(request):
    page = 'DashboardAuthor' if request.user.role=='author' else 'UserDashboardLayout'
    user = request.user
    user_data = {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "profile_picture": (
            user.profile_image.url if user.profile_picture else None
        ),  # 🔥 This is now a URL string
        # Add more fields if needed...
    }

    return render(request, page, {"auth": {"user": user_data}})


def pending_page(request):
    return render(request, 'ApprovalPending')


@login_required
def dashboard_profile(request):
    return render(request, "Dashboard/Profile")


@login_required
def dashboard_orders(request):
    orders = request.user.orders.prefetch_related("items").order_by("-order_date")

    order_data = []
    for order in orders:
        order_data.append(
            {
                "order_number": order.order_number,
                "order_date": order.order_date.strftime("%Y-%m-%d"),
                "status": order.status,
                "total_price": str(order.total_price),
                "items": [
                    {
                        "title": item.product_title,
                        "image_url": item.product_image_url,
                        "quantity": item.quantity,
                        "price": str(item.price),
                    }
                    for item in order.items.all()
                ],
            }
        )

    return render(request, "Dashboard/Orders", {"orders": order_data})


@login_required
def dashboard_inbox(request):
    messages = Message.objects.filter(
        recipient=request.user, is_deleted=False
    ).order_by("-timestamp")

    message_props = [
        {
            "id": msg.id,
            "sender": msg.sender.username,
            "subject": msg.subject,
            "timestamp": msg.timestamp.strftime("%Y-%m-%d %H:%M"),
            "is_read": msg.is_read,
        }
        for msg in messages
    ]

    return render(request, "Dashboard/Inbox", {"messages": message_props})


@login_required
def message_detail(request, pk):
    msg = get_object_or_404(Message, pk=pk, recipient=request.user)

    if not msg.is_read:
        msg.is_read = True
        msg.save()

    return render(
        request,
        "Dashboard/MessageDetail",
        {
            "message": {
                "id": msg.id,
                "sender": msg.sender.username,
                "subject": msg.subject,
                "body": msg.body,
                "timestamp": msg.timestamp.strftime("%Y-%m-%d %H:%M"),
                "is_read": msg.is_read,
            }
        },
    )


@require_POST
@login_required
def send_message(request):
    recipient_id = request.POST.get("recipient_id")
    subject = request.POST.get("subject")
    body = request.POST.get("body")

    recipient = get_object_or_404(User, id=recipient_id)

    msg = Message.objects.create(
        sender=request.user, recipient=recipient, subject=subject, body=body
    )

    Notification.objects.create(
        user=recipient,
        message=f"New message from {request.user.username}",
        link=f"/dashboard/inbox/{msg.id}",
    )

    return redirect("dashboard_inbox")


@login_required
def notifications_list(request):
    notifications = Notification.objects.filter(user=request.user).order_by(
        "-created_at"
    )

    notification_props = [
        {
            "id": n.id,
            "message": n.message,
            "link": n.link,
            "created_at": n.created_at.strftime("%Y-%m-%d %H:%M"),
            "is_read": n.is_read,
        }
        for n in notifications
    ]

    return render(
        request, "Dashboard/Notifications", {"notifications": notification_props}
    )


@require_POST
@login_required
def mark_notification_read(request, pk):
    notification = get_object_or_404(Notification, pk=pk, user=request.user)
    notification.is_read = True
    notification.save()
    return redirect("notifications_list")


@login_required
def dashboard_wallet(request):
    wallet = (
        Wallet.objects.select_related("user")
        .prefetch_related("transactions")
        .get(user=request.user)
    )
    transactions = wallet.transactions.order_by("-timestamp")

    return render(
        request,
        "Dashboard/Wallet",
        {
            "wallet": wallet,
            "transactions": transactions,
        },
    )


@login_required
def dashboard_wishlist(request):
    wishlist = Wishlist.objects.filter(user=request.user).select_related("product")
    items = [
        {
            "id": item.id,
            "product": {
                "id": item.product.id,
                "title": item.product.title,
                "price": float(item.product.price),
                "image": (
                    item.product.images.first().image.url
                    if item.product.images.exists()
                    else None
                ),
                "stock": item.product.stock_quantity > 0,
            },
            "added_at": item.added_at.strftime("%Y-%m-%d"),
            "price_at_addition": float(item.price_at_addition),
            "price_dropped": item.product.price < item.price_at_addition,
        }
        for item in wishlist
    ]
    return render(request, "Dashboard/Wishlist", {"wishlist": items})


@login_required
def add_to_wishlist(request, product_id):
    product = get_object_or_404(Product, id=product_id)
    Wishlist.objects.get_or_create(
        user=request.user,
        product=product,
        defaults={"price_at_addition": product.price},
    )
    return redirect(request.META.get("HTTP_REFERER", "/"))


@login_required
def remove_from_wishlist(request, wishlist_id):
    item = get_object_or_404(Wishlist, id=wishlist_id, user=request.user)
    item.delete()
    return redirect(request.META.get("HTTP_REFERER", "/"))


@login_required
def dashboard_assistant(request):
    return render(request, "Dashboard/Assistant")


@login_required
def dashboard_comments(request):
    return render(request, "Dashboard/Comments")


@login_required
def dashboard_support(request):

    support = SupportContact.objects.first()
    return render(
        request,
        "Dashboard/Support",
        {
            "support": {
                "whatsapp_number": support.whatsapp_number if support else "",
                "email": support.email if support else "",
                "phone": support.phone if support else "",
            }
        },
    )


def profile_password(request):
    return render(request, "Dashboard/Profile/Password")


def settings_notifications(request):
    return render(request, "Dashboard/Settings/Notifications")


def settings_privacy(request):
    return render(request, "Dashboard/Settings/Privacy")


def settings_security(request):
    return render(request, "Dashboard/Settings/Security")