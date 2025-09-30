import os
import json
from django.views.decorators.http import require_POST
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_protect
from django.conf import settings
from product.models import Product
import requests
from urllib.parse import urlparse, urlunparse


def _sample_products(limit=8):
    items = []
    try:
        qs = Product.objects.all()[:limit]
        for p in qs:
            items.append({
                "id": p.id,
                "title": getattr(p, 'title', ''),
                "slug": getattr(p, 'slug', ''),
                "price": float(getattr(p, 'price', 0) or 0),
                "url": f"/products/{getattr(p, 'slug', '')}",
            })
    except Exception:
        pass
    return items


def _forward_to_local_assistant(message: str, context: dict | None = None):
    """Forward the chat message to the local AI assistant service.

    Expects the external service at ASSISTANT_API_URL (default: http://localhost:8001/api/v1/chat)
    to accept JSON and return a JSON containing one of: reply | message | content.
    """
    url = os.getenv('ASSISTANT_API_URL', 'http://localhost:8010/api/v1/chat')
    headers = {
        'Content-Type': 'application/json',
    }
    # Optional API key if your local service requires it
    api_key = os.getenv('ASSISTANT_API_KEY')
    if api_key:
        headers['Authorization'] = f'Bearer {api_key}'

    payload = {
        'message': message,
        'context': context or {},
    }
    try:
        resp = requests.post(url, headers=headers, data=json.dumps(payload), timeout=30)
    except requests.RequestException as e:
        return {"error": f"network_error: {e}"}

    if resp.status_code >= 400:
        try:
            body = resp.json()
        except Exception:
            body = resp.text
        return {"error": {"status": resp.status_code, "body": body}}

    try:
        data = resp.json()
    except Exception as e:
        return {"error": f"invalid_json_response: {e}"}

    # Normalize the assistant text content from various possible keys
    text = (
        data.get('reply')
        or data.get('message')
        or data.get('content')
        or data.get('text')
    )
    if isinstance(text, str) and text.strip():
        return {"content": text}
    return {"error": {"status": 502, "body": data}}


def _assistant_health_url(api_url: str | None = None) -> str:
    api_url = api_url or os.getenv('ASSISTANT_API_URL', 'http://localhost:8010/api/v1/chat')
    try:
        parts = urlparse(api_url)
        # Replace path with /healthz and strip query/fragment
        return urlunparse((parts.scheme, parts.netloc, '/healthz', '', '', ''))
    except Exception:
        # Fallback: assume same host:port, default path
        return 'http://localhost:8010/healthz'


def assistant_healthz(request):
    """Health endpoint for the upstream assistant service.

    Returns: { status: "ok"|"down", upstream: { url, status_code, body? } }
    """
    url = _assistant_health_url()
    try:
        resp = requests.get(url, timeout=5)
        if resp.status_code == 200:
            try:
                body = resp.json()
            except Exception:
                body = resp.text
            return JsonResponse({
                'status': 'ok',
                'upstream': {'url': url, 'status_code': resp.status_code, 'body': body},
            })
        return JsonResponse({
            'status': 'down',
            'upstream': {'url': url, 'status_code': resp.status_code, 'body': resp.text},
        }, status=503)
    except requests.RequestException as e:
        return JsonResponse({
            'status': 'down',
            'upstream': {'url': url, 'error': str(e)},
        }, status=503)


@csrf_protect
@require_POST
def assistant_chat(request):
    try:
        payload = (
            json.loads(request.body.decode('utf-8'))
            if request.content_type == 'application/json'
            else request.POST
        )
        user_msg = (payload.get('message') or '').strip()
        if not user_msg:
            return JsonResponse({"error": "message required"}, status=400)

        # Minimal context forwarded to the assistant service (can be extended later)
        products = _sample_products(limit=10)
        context = {
            "user": {
                "id": getattr(getattr(request, 'user', None), 'id', None),
                "is_authenticated": bool(getattr(getattr(request, 'user', None), 'is_authenticated', False)),
            },
            "session_id": getattr(request, 'session', {}).get('session_key', None) or getattr(request.session, 'session_key', None),
            "catalog": products,
        }

        out = _forward_to_local_assistant(user_msg, context=context)
        if 'error' in out:
            # Log the error and provide a graceful fallback recommendation
            try:
                from django.utils.log import getLogger
                getLogger(__name__).warning("assistant_chat openai error: %s", out['error'])
            except Exception:
                pass
            prods = _sample_products(limit=5)
            if prods:
                recs = "\n".join([f"- {p['title']} – {p['price']} | {p['url']}" for p in prods])
                fallback = (
                    "Je rencontre un petit souci technique, mais voici quelques articles populaires que je peux vous recommander dès maintenant:\n"
                    f"{recs}\n"
                    "Dites-moi votre budget ou la catégorie qui vous intéresse et je raffinerai la sélection."
                )
            else:
                fallback = "Je rencontre un petit souci technique. Pouvez-vous réessayer dans un instant ?"
            return JsonResponse({"reply": fallback})
        return JsonResponse({"reply": out['content']})
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)
