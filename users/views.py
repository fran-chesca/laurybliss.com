
from django.shortcuts import get_object_or_404, redirect
from .models import Wishlist, Wallet, Message, Notification, SupportContact,Comment
from django.contrib.auth.models import User
from product.models import Product
from django.contrib import messages
from django.contrib.auth import update_session_auth_hash
from transactions.models import Transaction
from django.shortcuts import redirect
from django.views.decorators.http import require_POST
import json
from django.conf import settings
from django.contrib.auth.decorators import login_required
from django.core.mail import send_mail
from django.views.decorators.http import require_http_methods
from inertia import render
from .models import SupportConversation, SupportMessage, SupportContact
from django.utils import timezone


def _get_json_field(request, name):
    """
    Helper: parse JSON body if present and return field value or None.
    Inertia posts JSON, so we try request.body if request.POST is empty.
    """
    try:
        if not request.body:
            return None
        payload = json.loads(request.body.decode('utf-8'))
        return payload.get(name)
    except Exception:
        return None


@login_required
def dashboard_page(request):
    user = request.user
    user_data = {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "phone": user.phone,
        "gender": user.gender,
        "date_of_birth": user.date_of_birth,
        "country": user.country,
        "profile_picture": (
            user.profile_picture.url if user.profile_picture else None
        ),  # 🔥 This is now a URL string
        "date_joined": user.date_joined.isoformat(),
        "last_login": user.last_login.isoformat() if user.last_login else None,
        "role": user.role,
        # Add more fields if needed...
    }

    return render(request, "Dashboard/Profile", {"auth": {"user": user_data}})


def pending_page(request):
    return render(request, 'ApprovalPending')


@login_required
def dashboard_profile(request):
    user = request.user

    # ✅ Always pass user data under 'auth.user'
    user_data = {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "full_name": user.full_name,
        "phone": user.phone,
        "gender": user.gender,
        "date_of_birth": user.date_of_birth,
        "country": user.country,
        "profile_picture": user.profile_picture.url if user.profile_picture else None,
        "date_joined": user.date_joined.isoformat(),
        "last_login": user.last_login.isoformat() if user.last_login else None,
        "role": user.role,
    }

    # ✅ Use correct layout (match your React component)

    return render(request,"Dashboard/Profile", {"auth": {"user": user_data}})




@login_required
def dashboard_orders(request):
    # Get all transactions for the logged-in user
    transactions = Transaction.objects.filter(buyer=request.user).select_related('product').order_by('-created_at')

    # Prepare data for the frontend
    orders_data = []
    for txn in transactions:
        orders_data.append({
            "id": txn.id,
            "product": {
                "title": txn.product.title,
                "price": str(txn.product.price),
            },
            "quantity": txn.quantity,
            "status": txn.status,
            "total": str(txn.total_amount),
            "paymentMethod": txn.payment_method,
            "deliveryAddress": txn.address,
            "city": txn.city,
            "zipCode": txn.zip_code,
            "country": txn.country,
            "createdAt": txn.created_at.strftime("%Y-%m-%d %H:%M"),
        })

    # Send data to the Inertia page
    return render(request, "Dashboard/Orders", {"orders": orders_data})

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
    items = Wishlist.objects.filter(user=request.user).select_related('product')
    data = []
    for w in items:
        p = w.product
        data.append({
            'id': w.id,
            'product': {
                'id':         p.id,
                'slug':       p.slug,
                'title':      p.title,
                'price':      float(p.price),
                'image_url':  p.images.first().image.url if p.images.exists() else None,
                'in_stock':   p.stock_quantity > 0,
            },
            'added_at':         w.added_at.isoformat(),
            'price_at_addition': float(w.price_at_addition),
            'price_dropped':    p.price < w.price_at_addition,
        })
    return render(request, 'Dashboard/Wishlist', props={'wishlist': data})

@login_required
def remove_from_wishlist(request, product_id):
    w = get_object_or_404(Wishlist, user=request.user, product_id=product_id)
    w.delete()
    return redirect('dashboard_wishlist')





@login_required
def remove_from_wishlist(request, id):
    if request.method == "POST":
        try:
            item = Wishlist.objects.get(user=request.user, id=id)
            item.delete()
            messages.success(request, "Removed from wishlist.")
        except Wishlist.DoesNotExist:
            messages.error(request, "Item not found.")
        return redirect("dashboard_wishlist")  # ⚡ make sure this matches your Inertia route
    return redirect("dashboard_wishlist")



@login_required
def dashboard_assistant(request):
    return render(request, "Dashboard/AssistantAI")






@login_required
def dashboard_comments(request):
    if request.method == 'POST':
        data = json.loads(request.body)  # Read JSON from Inertia
        rating = int(data.get('rating', 5))
        comment_text = data.get('comment', '').strip()

        errors = {}
        if not comment_text:
            errors['comment'] = 'Le commentaire est requis.'
        elif len(comment_text) > 500:
            errors['comment'] = 'Le commentaire ne peut pas dépasser 500 caractères.'

        if errors:
            comments = Comment.objects.filter(user=request.user).order_by('-created_at')
            return render(request, 'Dashboard/Comments', {  # ✅ Inertia render
                'errors': errors,
                'old': {'rating': rating, 'comment': comment_text},
                'comments': comments,
            })

        Comment.objects.create(user=request.user, rating=rating, comment=comment_text)
        request.session['flash'] = {'success': 'Merci pour votre retour !'}
        return redirect('dashboard_comments')  # redirect back with flash

    # GET request
    comments = Comment.objects.filter(user=request.user).order_by('-created_at')
    flash = request.session.pop('flash', None)
    return render(request, 'Dashboard/Comments', {
        'comments': comments,
        'flash': flash,
    })










def _serialize_conversation(conv):
    """Return a dict for Inertia props"""
    return {
        'id': conv.id,
        'subject': conv.subject,
        'status': conv.status,
        'created_at': conv.created_at.isoformat(),
        'last_activity_at': conv.last_activity_at.isoformat() if conv.last_activity_at else None,
        'messages': [
            {
                'id': m.id,
                'sender_role': m.sender_role,
                'sender_username': m.sender.username if m.sender else None,
                'body': m.body,
                'is_read': m.is_read,
                'created_at': m.created_at.isoformat(),
            } for m in conv.messages.all().order_by('created_at')
        ]
    }

@login_required
@require_http_methods(["GET", "POST"])
def support_view(request):
    """
    Single view for GET and POST. GET returns all user conversations.
    POST creates a new conversation or appends a message to an existing conversation.
    """
    contact = SupportContact.objects.first()
    support_data = {
        "email": contact.email if contact else getattr(settings, "SUPPORT_EMAIL", "support@example.com"),
        "phone": contact.phone if contact else getattr(settings, "SUPPORT_PHONE", ""),
    }

    # GET: return user's conversations
    if request.method == "GET":
        convs_qs = SupportConversation.objects.filter(user=request.user).prefetch_related('messages')
        convs = [_serialize_conversation(c) for c in convs_qs]
        return render(request, "Dashboard/Support", props={"support": support_data, "conversations": convs})

    # POST: create new conversation or append to existing
    # Accept both form-encoded and JSON (Inertia) bodies
    conversation_id = request.POST.get('conversation_id') or _get_json_field(request, 'conversation_id')
    subject = request.POST.get('subject') or _get_json_field(request, 'subject')
    body = request.POST.get('message') or _get_json_field(request, 'message')
    user = request.user

    if not body or (not conversation_id and not subject):
        # return page with error flash
        convs_qs = SupportConversation.objects.filter(user=user).prefetch_related('messages')
        convs = [_serialize_conversation(c) for c in convs_qs]
        return render(
            request,
            "Dashboard/Support",
            props={
                "support": support_data,
                "conversations": convs,
                "flash": {"error": "Veuillez fournir un sujet (si nouvelle conversation) et un message."},
            },
        )

    if conversation_id:
        conv = get_object_or_404(SupportConversation, pk=int(conversation_id), user=user)
        # append message
        msg = SupportMessage.objects.create(
            conversation=conv,
            sender=user,
            sender_role='user',
            body=body,
        )
        conv.last_activity_at = timezone.now()
        conv.save()
    else:
        # new conversation
        conv = SupportConversation.objects.create(user=user, subject=subject, last_activity_at=timezone.now())
        msg = SupportMessage.objects.create(
            conversation=conv,
            sender=user,
            sender_role='user',
            body=body,
        )

    # Send email notification to admin (optional)
    try:
        send_mail(
            subject=f"[Support] {conv.subject} (Conv #{conv.id})",
            message=f"From: {user.email}\n\n{body}\n\nView conversation id: {conv.id}",
            from_email=getattr(settings, "DEFAULT_FROM_EMAIL", settings.EMAIL_HOST_USER),
            recipient_list=[getattr(settings, "ADMIN_EMAIL", settings.DEFAULT_FROM_EMAIL)],
            fail_silently=True,
        )
    except Exception:
        # swallow to avoid failing the request; you can log if you want
        pass

    # Return updated list so frontend re-renders with new message
    convs_qs = SupportConversation.objects.filter(user=user).prefetch_related('messages')
    convs = [_serialize_conversation(c) for c in convs_qs]
    return render(
        request,
        "Dashboard/Support",
        props={
            "support": support_data,
            "conversations": convs,
            "flash": {"success": "Votre message a été envoyé avec succès !"},
        },
    )


def profile_password(request):
    return render(request, "Dashboard/Profile/Password")


def settings_notifications(request):
    return render(request, "Dashboard/Settings/Notifications")


@login_required
def settings_privacy(request):
    user = request.user

    if request.method == "POST":
        # Save form data
        user.profile_visible_to = request.POST.get("profile_visible_to", "everyone")
        user.show_email = request.POST.get("show_email") == "on"
        user.show_phone = request.POST.get("show_phone") == "on"
        user.allow_tracking = request.POST.get("allow_tracking") == "on"
        user.allow_personalization = request.POST.get("allow_personalization") == "on"
        user.index_in_search = request.POST.get("index_in_search") == "on"
        user.save()

        # ✅ Set success flash message
        return render(request, "Dashboard/Settings/Privacy", {
            "flash": {"success": "Paramètres de confidentialité mis à jour."},
            "privacy": {
                "profile_visible_to": user.profile_visible_to,
                "show_email": user.show_email,
                "show_phone": user.show_phone,
                "allow_tracking": user.allow_tracking,
                "allow_personalization": user.allow_personalization,
                "index_in_search": user.index_in_search,
            },
            "auth": {
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "full_name": user.full_name,
                    "profile_picture": user.profile_picture.url if user.profile_picture else None,
                }
            }
        })

    # For GET request
    return render(request, "Dashboard/Settings/Privacy", {
        "privacy": {
            "profile_visible_to": getattr(user, "profile_visible_to", "everyone"),
            "show_email": getattr(user, "show_email", False),
            "show_phone": getattr(user, "show_phone", False),
            "allow_tracking": getattr(user, "allow_tracking", True),
            "allow_personalization": getattr(user, "allow_personalization", True),
            "index_in_search": getattr(user, "index_in_search", True),
        },
        "flash": {
            "success": request.session.pop("success", None),
            "warning": request.session.pop("warning", None),
        },
        "auth": {
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "full_name": user.full_name,
                "profile_picture": user.profile_picture.url if user.profile_picture else None,
            }
        }
    })



def settings_security(request):
    return render(request, "Dashboard/Settings/Security")


def delete_account(request):
    if request.method == "DELETE":
        user = request.user
        user.delete()
        return redirect("home")


@login_required
def download_user_data(request):
    # Gather user data
    data = {
        "user": {
            "id": request.user.id,
            "username": request.user.username,
            "email": request.user.email,
            "date_joined": request.user.date_joined.isoformat(),
            "last_login": (
                request.user.last_login.isoformat() if request.user.last_login else None
            ),
        },
        "profile": {
            "full_name": request.user.profile.full_name,
            "phone": request.user.profile.phone,
            "country": request.user.profile.country,
            "date_of_birth": (
                request.user.profile.date_of_birth.isoformat()
                if request.user.profile.date_of_birth
                else None
            ),
        },
        "orders": [
            {
                "order_number": order.order_number,
                "total": str(order.total_price),
                "status": order.status,
                "date": order.order_date.isoformat(),
                "item_count": order.items.count(),
            }
            for order in request.user.orders.all()
        ],
        "reviews": [
            {
                "product": review.product.name,
                "rating": review.rating,
                "comment": review.content,
                "created_at": review.created_at.isoformat(),
            }
            for review in request.user.reviews.all()
        ],
        # "wallet": {
        #     "balance": str(request.user.wallet.balance),
        #     "transaction_count": request.user.transactions.count(),
        # },
    }

    # Return as downloadable JSON
    response = HttpResponse(
        json.dumps(
            data, indent=2, ensure_ascii=False
        ),  # ensure_ascii=False for French chars
        content_type="application/json",
    )
    response["Content-Disposition"] = (
        'attachment; filename="mes_donnees_laurybliss.json"'
    )
    return response



@login_required
def edit_profile(request):
    user = request.user
    return render(
        request,
        "Dashboard/Profile/Edit",  # Ensure this template exists and uses the auth.user data
        {
            "auth": {
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "first_name": getattr(user, "first_name", ""),
                    "last_name": getattr(user, "last_name", ""),
                    "full_name": getattr(user, "full_name", ""),
                    "email": user.email,
                    "phone": getattr(user, "phone", ""),
                    "gender": getattr(user, "gender", ""),
                    "date_of_birth": getattr(user, "date_of_birth", ""),
                    "country": getattr(user, "country", ""),
                    "profile_picture": (
                        user.profile_picture.url
                        if getattr(user, "profile_picture", None)
                        else None
                    ),
                    "date_joined": user.date_joined.isoformat(),
                    "last_login": (
                        user.last_login.isoformat() if user.last_login else None
                    ),
                    "role": getattr(user, "role", "Utilisateur"),
                    "status": getattr(user, "status", "Actif"),
                }
            }
        },
    )


@login_required
def update_profile(request):
    if request.method == "POST":
        user = request.user

        # ✅ Update fields
        user.username = request.POST.get("username", "").strip()
        user.first_name = request.POST.get("first_name", "").strip()
        user.last_name = request.POST.get("last_name", "").strip()
        user.email = request.POST.get("email", "").strip()
        user.phone = request.POST.get("phone", "").strip()
        user.gender = request.POST.get("gender", "").strip()
        user.date_of_birth = request.POST.get("date_of_birth") or None
        user.country = request.POST.get("country", "").strip()

        # ✅ Handle profile picture
        if "profile_picture" in request.FILES:
            user.profile_picture = request.FILES["profile_picture"]

        user.save()

        # ✅ Flash success message
        messages.success(request, "Profil mis à jour avec succès.")

        # ✅ Redirect back to edit page
        return redirect("dashboard_profile")

    # If GET or other methods, redirect back with error
    messages.error(request, "Méthode invalide.")
    return redirect("edit_profile")



@login_required
def update_password(request):
    if request.method == "POST":
        current_password = request.POST.get('current_password')
        new_password = request.POST.get('new_password')
        confirm_password = request.POST.get('confirm_password')
        user = request.user

        # 1. Check current password
        if not user.check_password(current_password):
            messages.error(request, "Le mot de passe actuel est incorrect.")
            return redirect('edit_profile')

        # 2. Check if new password is the same as current
        if user.check_password(new_password):
            messages.error(request, "Le nouveau mot de passe ne peut pas être identique à l'actuel.")
            return redirect('edit_profile')

        # 3. Confirm new password matches
        if new_password != confirm_password:
            messages.error(request, "Les nouveaux mots de passe ne correspondent pas.")
            return redirect('edit_profile')

        # 4. Password too short
        if len(new_password) < 8:
            messages.error(request, "Le nouveau mot de passe doit contenir au moins 8 caractères.")
            return redirect('edit_profile')

        # ✅ 5. Save new password
        user.set_password(new_password)
        user.save()

        # ✅ Keep user logged in
        update_session_auth_hash(request, user)

        # ✅ Success message
        messages.success(request, "Mot de passe mis à jour avec succès.")

        # ✅ Redirect to edit profile page
        return redirect('edit_profile')

    # If GET or other methods
    return redirect('edit_profile')


