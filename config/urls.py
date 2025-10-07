from django.urls import path, include
from django.contrib import admin
from users import views as user_views
from django.conf import settings
from django.conf.urls.static import static
from config.views import home, custom_logout, about, checkout,admin_dashboard,contact,maya
from product.views import submit_review,category_list
from . import views
from config.view  import admin_products,auth,admin_categories,admin_transactions,admin_users,support_api,assistant_api



urlpatterns = [
    path('', home, name='home'),
    path('healthz/', views.healthz, name='healthz'),
    path('accounts/pending/', user_views.pending_page, name='account_pending'),
    path('dashboard/', include('users.urls')),  # include all users URLs under /dashboard/
    path('dashboard/', user_views.dashboard_page, name='dashboard'),

    path("accounts/signup/", auth.signup_view, name="signup"),
    path("accounts/login/", auth.login_view, name="login"),
    path("accounts/password/forgot/", auth.forgot_password_view, name="forgot_password"),
    path("accounts/profile", auth.profile_view, name="profile"),
    path("accounts/email-sent/", auth.email_sent_view, name="email_sent"),
    path("accounts/resend-confirmation/", auth.resend_confirmation_view, name="resend_confirmation"),
    path("accounts/logout/", auth.logout_view, name="logout"),




    path('admin/dashboard/', admin_dashboard, name='admin_dashboard'),
    path('admin/analytics/', views.analytics_view, name='admin_analytics'),
    path('admin/sales/', views.sales_view, name='admin_sales'),


    path('admin/users/', admin_users.admin_users_list, name='admin_users_list'),
    path('admin/users/create/', admin_users.admin_user_create, name='admin_user_create'),
    path('admin/users/<int:pk>/edit/', admin_users.admin_user_edit, name='admin_user_edit'),
    path('admin/users/<int:pk>/delete/', admin_users.admin_user_delete, name='admin_user_delete'),
    path('admin/users/<int:pk>/deactivate/', admin_users.admin_user_deactivate, name='admin_user_deactivate'),
    path('admin/users/<int:pk>/restore/', admin_users.admin_user_restore, name='admin_user_restore'),
    path('admin/users/bulk-delete/', admin_users.admin_users_bulk_delete, name='admin_users_bulk_delete'),
    path('admin/users/bulk-deactivate/', admin_users.admin_users_bulk_deactivate, name='admin_users_bulk_deactivate'),
    path('admin/users/bulk-restore/', admin_users.admin_users_bulk_restore, name='admin_users_bulk_restore'),
    path('admin/users/<int:pk>/', admin_users.admin_user_detail, name='admin_user_detail'),
    path('admin/support/', admin_users.support_admin_view, name='admin_support'),
    path('admin/support/reply/<int:conv_id>/', admin_users.support_admin_reply, name='admin_support_reply'),
    path('api/support/mark-read/', support_api.api_mark_conversation_read, name='api_support_mark_read'),
    path('api/support/unread-count/', support_api.api_support_unread_count, name='api_support_unread_count'),


    path('admin/user/create/', views.create_any_user, name='create_any_user'),
    path('admin/user/<int:user_id>/edit/', views.edit_user, name='edit_user'),
    path('admin/user/<int:user_id>/delete/', views.delete_user, name='delete_user'),
    path('admin/user/', views.list_users, name='list_users'),

    # Management
    path('admin/customers/', views.customer_list_view, name='admin_customers'),
    path('admin/warehouse/', views.warehouse_view, name='admin_warehouse'),
    path('admin/reports/', views.reports_view, name='  admin_reports'),
    path('admin/users/create/', views.create_any_user, name='create_any_user'),
    path('admin/users/', views.list_users, name='list_users'),
    path('admin/users/<int:user_id>/edit/', views.edit_user, name='edit_user'),
    path('admin/users/<int:user_id>/delete/', views.delete_user, name='delete_user'),


    #AdminProductsRoutes
    path('admin/products/', admin_products.product_list_view, name='admin_products'),
    path('admin/products/create/', admin_products.ProductCreateView.as_view(), name='admin_products_create'),
    path('admin/products/<int:pk>/edit/', admin_products.ProductEditView.as_view(), name='product_edit'),
    path('admin/products/<int:id>/delete/', admin_products.product_delete, name='admin_products_delete'),
    path('admin/products/<int:id>/detail/', admin_products.product_detail, name='product_detail'),


    path("admin/products/images/", admin_products.ProductImageListView.as_view(), name="product_image_list"),
    path("admin/products/images/upload/", admin_products.ProductImageUploadView.as_view(), name="product_image_upload"),
    path("admin/products/images/<int:pk>/delete/", admin_products.ProductImageDeleteView.as_view(), name="product_image_delete"),

    path("admin/product-videos/", admin_products.product_video_list, name="product_video_list"),
    path("admin/product-videos/create/", admin_products.product_video_create, name="product_video_create"),
    path("admin/product-videos/<int:pk>/edit/", admin_products.product_video_edit, name="product_video_edit"),

    #grouped products
    path("admin/product-groups/", admin_products.ProductGroupListView.as_view(), name="product_group_list"),
    path("admin/product-groups/create/", admin_products.ProductGroupCreateView.as_view(), name="product_group_create"),
    path("admin/product-groups/<int:pk>/", admin_products.ProductGroupDetailView.as_view(), name="product_group_detail"),
    path("admin/product-groups/<int:pk>/edit/", admin_products.ProductGroupEditView.as_view(), name="product_group_edit"),
    path("admin/product-groups/<int:pk>/delete/", admin_products.ProductGroupDeleteView.as_view(), name="product_group_delete"),
    path("admin/product-groups/<int:pk>/detail/", admin_products.ProductGroupDetailView.as_view(), name="product_group_detail"),



    path('admin/reviews/', admin_products.review_list_view, name='admin_reviews'),
    path('admin/reviews/create/', admin_products.review_create_view, name='admin_reviews_create'),
    path('admin/reviews/<int:review_id>/edit/', admin_products.edit_review, name='admin_review_edit'),
    path('admin/reviews/<int:id>/delete/', admin_products.review_delete_view, name='admin_reviews_delete'),
    path('admin/reviews/<int:review_id>/', admin_products.review_detail, name='review_detail'),
    path('admin/reviews/<int:review_id>/media/upload/', admin_products.upload_review_media, name='upload_review_media'),
    path('admin/reviews/media/<int:media_id>/delete/', admin_products.delete_review_media, name='delete_review_media'),


    path('admin/categories/', admin_categories.CategoryListView.as_view(), name='category_list'),
    path('admin/categories/create/', admin_categories.CategoryCreateView.as_view(), name='category_create'),
    path('admin/categories/<int:pk>/edit/', admin_categories.CategoryEditView.as_view(), name='category_edit'),
    path('admin/categories/<int:pk>/delete/', admin_categories.CategoryDeleteView.as_view(), name='category_delete'),


    # Notifications
    path('admin/transactions/',                        admin_transactions.transaction_list_view,     name='admin_transactions'),
    path('admin/transactions/<int:pk>/',               admin_transactions.transaction_detail_view,   name='transaction_detail'),
    path("admin/transactions/<int:pk>/update-status/", admin_transactions.update_transaction_status, name="transaction_update_status"),
    path('admin/transactions/<int:pk>/delete/',        admin_transactions.transaction_delete_view,   name='transaction_delete'),

    path('admin/messages/', views.message_list_view, name='admin_messages'),


    path('products/', include('product.urls')),
    path('api/products/<slug:slug>/submit-review/', submit_review, name='submit_review'),
    path('api/assistant/chat/', assistant_api.assistant_chat, name='assistant_chat'),
    path('api/assistant/healthz/', assistant_api.assistant_healthz, name='assistant_healthz'),
    path('about/', about , name='about'),
    path('contact/', contact , name='contact'),
    path('maya/', maya, name='maya'),
    path('checkout/', checkout, name='checkout'),
    path('logout/', custom_logout, name='custom_logout'),
    path('accounts/', include('allauth.urls')),
    path('transactions/', include('transactions.urls')),
    path('users/', include('users.urls')),
    path('categories/', category_list, name='category_list'),


    path('accounts/login/', auth.login_view, name='account_login'),
    path('accounts/profile/', auth.profile_view, name='account_profile'),


]

# Expose Django's built-in admin at /admin/ without breaking custom admin/* pages.
# All custom admin/* routes are declared above; this catch-all goes last on purpose.
# Ne pas exposer l’admin Django en prod: on la désactive en supprimant la route.
# Si besoin ponctuel d'accès local, préférez un chemin obscurci et conditionné par DEBUG.
# Exemple (commenté):
# if settings.DEBUG:
#     urlpatterns += [path('django-admin/', admin.site.urls)]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
