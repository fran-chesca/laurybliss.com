from django.contrib import admin
from django.urls import path, include
from django.views.generic import TemplateView
from users import views as user_views
from django.conf import settings
from django.conf.urls.static import static
from config.views import home, custom_logout, about, checkout, contact
from inertia.middleware import InertiaMiddleware
from product.views import submit_review, category_list
from .view  import auth


urlpatterns = [
    path('admin/', admin.site.urls),
    path('', home, name='home'),
    path('accounts/pending/', user_views.pending_page, name='account_pending'),
    path('dashboard/', user_views.dashboard_page, name='dashboard'),

    path('products/', include('product.urls')),
    path('api/products/<slug:slug>/submit-review/', submit_review, name='submit_review'),
    path('about/', about , name='about'),
    path('contact/', contact , name='contact'),
    path('checkout/', checkout, name='checkout'),
    path('logout/', custom_logout, name='custom_logout'),
    path('accounts/', include('allauth.urls')),
    path('transactions/', include('transactions.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)