# views.py (or support_api.py)
import json
from django.views.decorators.http import require_POST
from django.shortcuts import get_object_or_404
from django.http import JsonResponse
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_GET

from users.models import SupportConversation, SupportMessage

@login_required
@require_POST
def api_mark_conversation_read(request):
    """
    Mark messages read.

    - If conversation_id is provided: mark admin->user (for that conv) if owner is the current user,
      or mark user->admin (for that conv) if current user is staff.
    - If conversation_id is NOT provided:
        * if current user is staff -> mark ALL user->admin unread messages as read (across all convs)
        * else -> mark ALL admin->user unread messages for this user as read (across all convs)
    Accepts application/json or form-encoded body.
    """
    # parse conversation_id if present
    conv_id = None
    try:
        if request.content_type == "application/json":
            payload = json.loads(request.body.decode("utf-8") or "{}")
            conv_id = payload.get("conversation_id")
        else:
            conv_id = request.POST.get("conversation_id")
        if conv_id is not None and conv_id != "":
            conv_id = int(conv_id)
    except Exception:
        return JsonResponse({"error": "Invalid conversation_id"}, status=400)

    user = request.user

    if conv_id:
        conv = get_object_or_404(SupportConversation, pk=conv_id)
        if user.is_staff:
            qs = conv.messages.filter(sender_role='user', is_read=False)
        else:
            # ensure user owns the conversation
            if conv.user_id != user.id:
                return JsonResponse({"error": "Not allowed"}, status=403)
            qs = conv.messages.filter(sender_role='admin', is_read=False)
        marked = qs.update(is_read=True)
        return JsonResponse({"ok": True, "marked": marked})

    # No conv_id: mark across all conversations depending on role
    if user.is_staff:
        # admin: mark all user->admin unread messages as read
        qs = SupportMessage.objects.filter(sender_role='user', is_read=False)
    else:
        # normal user: mark admin->user unread messages in their conversations
        qs = SupportMessage.objects.filter(conversation__user=user, sender_role='admin', is_read=False)

    marked = qs.update(is_read=True)
    return JsonResponse({"ok": True, "marked": marked})




@require_GET
@login_required
def api_support_unread_count(request):
    """
    Return unread message count for current user:
      - staff: number of unread messages sent BY USERS (so admin sees incoming user messages)
      - non-staff: number of unread messages sent BY ADMINS to this user
    """
    user = request.user

    if user.is_staff:
        # Admin sees user->admin unread messages
        count = SupportMessage.objects.filter(sender_role='user', is_read=False).count()
    else:
        # Regular user sees admin->user unread messages in their conversations
        count = SupportMessage.objects.filter(conversation__user=user, sender_role='admin', is_read=False).count()

    return JsonResponse({"unread_count": count})
