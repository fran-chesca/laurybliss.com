# transactions/views.py  — replace create_order with this version

import json
import logging
from decimal import Decimal

from django.conf import settings
from django.core.mail import send_mail
from django.http import JsonResponse, HttpResponseBadRequest
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.decorators import login_required

from django.db import transaction
from .models import Transaction
from product.models import Product, ProductGroup

logger = logging.getLogger(__name__)


def _try_int(val):
    try:
        return int(val)
    except Exception:
        return None


def _expand_item_to_products(item):
    """
    Return list of (Product instance, quantity) for a single cart `item`.
    `item` expected shape: { id: <id-or-slug>, quantity: <int>, type?: 'product'|'group' }
    Raises ValueError with friendly message if not resolvable.
    """
    raw_id = item.get("id")
    qty = item.get("quantity", 1)
    if qty is None:
        qty = 1
    try:
        qty = int(qty)
    except (TypeError, ValueError):
        raise ValueError("Quantity must be an integer.")

    if qty < 1:
        raise ValueError("Quantity must be >= 1.")

    item_type = (item.get("type") or "").lower() if item.get("type") else None

    # If explicit type provided, use it
    if item_type == "product":
        # try pk then slug
        pid = _try_int(raw_id)
        if pid is not None:
            try:
                p = Product.objects.get(pk=pid)
                return [(p, qty)]
            except Product.DoesNotExist:
                raise ValueError(f"Product with id {pid} not found.")
        # try slug
        try:
            p = Product.objects.get(slug=str(raw_id))
            return [(p, qty)]
        except Product.DoesNotExist:
            raise ValueError(f"Product with slug '{raw_id}' not found.")

    if item_type == "group":
        gid = _try_int(raw_id)
        if gid is not None:
            members = list(Product.objects.filter(group_id=gid))
            if not members:
                raise ValueError(f"ProductGroup {gid} contains no products.")
            return [(m, qty) for m in members]
        # try slug
        try:
            g = ProductGroup.objects.get(slug=str(raw_id))
            members = list(Product.objects.filter(group=g))
            if not members:
                raise ValueError(f"ProductGroup '{raw_id}' contains no products.")
            return [(m, qty) for m in members]
        except ProductGroup.DoesNotExist:
            raise ValueError(f"ProductGroup '{raw_id}' not found.")

    # No explicit type — be resilient:
    # 1) If raw_id like "group-72" or "product-12" parse it
    if isinstance(raw_id, str) and "-" in raw_id:
        prefix, possible_id = raw_id.split("-", 1)
        pid = _try_int(possible_id)
        if pid is not None:
            if prefix.lower().startswith("g"):  # group-72 etc
                members = list(Product.objects.filter(group_id=pid))
                if members:
                    return [(m, qty) for m in members]
            else:
                # try product first
                try:
                    p = Product.objects.get(pk=pid)
                    return [(p, qty)]
                except Product.DoesNotExist:
                    members = list(Product.objects.filter(group_id=pid))
                    if members:
                        return [(m, qty) for m in members]

    # 2) If raw_id is numeric -> try product pk then group pk
    pid = _try_int(raw_id)
    if pid is not None:
        # try product pk
        try:
            p = Product.objects.get(pk=pid)
            return [(p, qty)]
        except Product.DoesNotExist:
            # try group pk -> expand
            members = list(Product.objects.filter(group_id=pid))
            if members:
                return [(m, qty) for m in members]
            raise ValueError(f"Item id {pid} not found as a product or product group.")

    # 3) raw_id non-numeric -> try product slug then group slug
    if isinstance(raw_id, str):
        try:
            p = Product.objects.get(slug=raw_id)
            return [(p, qty)]
        except Product.DoesNotExist:
            try:
                g = ProductGroup.objects.get(slug=raw_id)
                members = list(Product.objects.filter(group=g))
                if not members:
                    raise ValueError(f"ProductGroup '{raw_id}' contains no products.")
                return [(m, qty) for m in members]
            except ProductGroup.DoesNotExist:
                raise ValueError(f"Item id '{raw_id}' not found as a product slug or product group slug.")

    # fallback
    raise ValueError(f"Could not resolve item id: {raw_id}")


@csrf_exempt
@login_required
def create_order(request):
    if request.method != "POST":
        return HttpResponseBadRequest("Only POST allowed.")

    # helpful debugging: log body (remove or lower verbosity in production)
    try:
        raw_body = request.body.decode("utf-8")
        data = json.loads(raw_body)
    except Exception:
        logger.exception("Invalid JSON body in create_order")
        return HttpResponseBadRequest("Invalid JSON payload.")

    logger.debug("create_order payload: %s", data)

    shipping = data.get("shipping", {})
    items = data.get("items", [])

    # validate shipping
    required = ["first_name", "last_name", "email", "phone", "address", "city", "zip", "country"]
    for f in required:
        if not shipping.get(f) or not str(shipping.get(f)).strip():
            return HttpResponseBadRequest(f"Missing shipping field: {f}.")

    if not items or not isinstance(items, list):
        return HttpResponseBadRequest("Items list is required.")

    # Build aggregated map: product_id -> total_qty
    aggregated = {}
    try:
        for item in items:
            expanded = _expand_item_to_products(item)  # list of (Product, qty)
            for prod, q in expanded:
                aggregated[prod.id] = aggregated.get(prod.id, 0) + int(q)
    except ValueError as ve:
        logger.warning("create_order bad item: %s", ve)
        return HttpResponseBadRequest(str(ve))

    if not aggregated:
        return HttpResponseBadRequest("No valid items were processed.")

    created_ids = []
    order_summary = []
    total_amount_sum = Decimal("0.00")

    product_ids = list(aggregated.keys())

    try:
        with transaction.atomic():
            products_qs = Product.objects.select_for_update().filter(pk__in=product_ids)
            products_map = {p.id: p for p in products_qs}

            missing = [pid for pid in product_ids if pid not in products_map]
            if missing:
                return HttpResponseBadRequest(f"Some products not found after expansion: {missing}")

            # stock validation
            for pid, req_qty in aggregated.items():
                prod = products_map[pid]
                if req_qty < 1:
                    return HttpResponseBadRequest(f"Invalid quantity for product {prod.title}.")
                if req_qty > prod.stock_quantity:
                    return HttpResponseBadRequest(f"Insufficient stock for “{prod.title}.”")

            # create transactions & deduct stock
            for pid, req_qty in aggregated.items():
                prod = products_map[pid]
                prod.stock_quantity -= req_qty
                prod.save(update_fields=["stock_quantity"])

                total_amount = (prod.price or Decimal("0.00")) * Decimal(req_qty)

                tx = Transaction.objects.create(
                    buyer=request.user,
                    product=prod,
                    quantity=req_qty,
                    total_amount=total_amount,
                    payment_method="COD",
                    status="pending",
                    first_name=shipping["first_name"].strip(),
                    last_name=shipping["last_name"].strip(),
                    email=shipping["email"].strip(),
                    phone=shipping["phone"].strip(),
                    address=shipping["address"].strip(),
                    city=shipping["city"].strip(),
                    zip_code=shipping["zip"].strip(),
                    country=shipping["country"].strip(),
                )
                created_ids.append(tx.id)
                order_summary.append(f"{prod.title} (×{req_qty}) – ${total_amount:.2f}")
                total_amount_sum += total_amount
    except Exception as exc:
        logger.exception("create_order failed")
        return JsonResponse({"success": False, "error": str(exc)}, status=500)

    # send emails (best-effort)
    buyer_subject = "DevStore Order Confirmation"
    buyer_message = (
            f"Hello {request.user.username},\n\n"
            "Thank you for your order. Here are the details:\n\n"
            + "\n".join(order_summary)
            + f"\n\nOrder Total: ${total_amount_sum:.2f}\n\n"
              "We will begin processing your order shortly.\n\n"
              "— DevStore Team"
    )
    send_mail(
        subject=buyer_subject,
        message=buyer_message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[request.user.email],
        fail_silently=True,
    )

    admin_emails = [email for _, email in getattr(settings, "ADMINS", [])]
    if admin_emails:
        admin_subject = f"New Order Placed by {request.user.username}"
        admin_message = (
                f"A new order has been placed by {request.user.username} ({request.user.email}):\n\n"
                + "\n".join(order_summary)
                + f"\n\nOrder Total: ${total_amount_sum:.2f}\n\n"
                  f"Transaction IDs: {', '.join(map(str, created_ids))}\n"
        )
        send_mail(
            subject=admin_subject,
            message=admin_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=admin_emails,
            fail_silently=True,
        )

    return JsonResponse({"success": True, "transaction_ids": created_ids})
