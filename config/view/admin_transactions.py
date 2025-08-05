# config/view/admin_transactions.py

from django.shortcuts import get_object_or_404, redirect
from django.contrib import messages
from django.contrib.admin.views.decorators import staff_member_required

from django.core.paginator import Paginator
from django.db.models import Q
from inertia import render
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import csrf_exempt
from transactions.models import Transaction
from django.http import JsonResponse


@staff_member_required
def transaction_list_view(request):
    search       = request.GET.get('search', '').strip()
    sort         = request.GET.get('sort', 'recent')
    status_filter= request.GET.get('status')    # no default to ''!
    page_number  = request.GET.get('page', 1)

    qs = Transaction.objects.select_related('product', 'buyer')

    if search:
        qs = qs.filter(
            Q(product__title__icontains=search) |
            Q(buyer__username__icontains=search)
        )

    # only apply if status_filter is one of our choices
    if status_filter in dict(Transaction.STATUS_CHOICES):
        qs = qs.filter(status=status_filter)

    qs = qs.order_by('created_at' if sort == 'oldest' else '-created_at')

    page = Paginator(qs, 10).get_page(page_number)

    data = [{
        'id': tx.id,
        'product_title': tx.product.title,
        'buyer_username': tx.buyer.username if tx.buyer else 'Guest',
        'quantity': tx.quantity,
        'total_amount': float(tx.total_amount),
        'status': tx.status,
        'payment_method': tx.payment_method,
        'created_at': tx.created_at.strftime('%Y-%m-%d %H:%M'),
    } for tx in page]

    return render(request, "Admin/transactions/Transactions", {
        'transactions': data,
        'pagination': {
            'page': page.number,
            'total_pages': page.paginator.num_pages,
            'has_next': page.has_next(),
            'has_prev': page.has_previous(),
        },
        'filters': {
            'search': search,
            'sort':   sort,
            'status': status_filter or '',
        },
    })

@csrf_exempt  # only use this for dev, in production use CSRF token properly
@require_POST
@staff_member_required
def update_transaction_status(request, pk):
    try:
        tx = Transaction.objects.get(pk=pk)
        new_status = request.POST.get("status")
        if new_status and new_status != tx.status:
            tx.status = new_status
            tx.save()
            return JsonResponse({"success": True, "new_status": tx.status})
        return JsonResponse({"success": False, "error": "Invalid or same status"})
    except Transaction.DoesNotExist:
        return JsonResponse({"success": False, "error": "Transaction not found"})

@staff_member_required
def transaction_detail_view(request, pk):
    tx = get_object_or_404(Transaction.objects.select_related('product','buyer'), pk=pk)
    return render(request, "Admin/transactions/TransactionDetail", {
        'transaction': {
            'id': tx.id,
            'product_title': tx.product.title,
            'buyer_username': tx.buyer.username if tx.buyer else 'Guest',
            'quantity': tx.quantity,
            'total_amount': str(tx.total_amount),
            'status': tx.status,
            'payment_method': tx.payment_method,
            'created_at': tx.created_at.strftime('%Y-%m-%d %H:%M'),
            'shipping': {
                'first_name': tx.first_name or '',
                'last_name': tx.last_name or '',
                'email': tx.email or '',
                'phone': tx.phone or '',
                'address': tx.address or '',
                'city': tx.city or '',
                'state': tx.state or '',
                'zip_code': tx.zip_code or '',
                'country': tx.country or '',
            },
        }
    })

@staff_member_required
def transaction_delete_view(request, pk):
    tx = get_object_or_404(Transaction, pk=pk)
    tx.delete()
    messages.success(request, "Transaction deleted.")
    return redirect('/admin/transactions/')
