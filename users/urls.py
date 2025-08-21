from django.urls import path, include
from . import views
from allauth.account.views import LoginView

urlpatterns = [
    path('accounts/', include('allauth.urls')),
    path('profile/', views.dashboard_profile, name='dashboard_profile'),
    path('orders/', views.dashboard_orders, name='dashboard_orders'),
    path('wishlist/', views.dashboard_wishlist, name='dashboard_wishlist'),
    path('wishlist/<int:id>/', views.remove_from_wishlist, name='remove_from_wishlist'),

    # path('wallet/', views.dashboard_wallet, name='dashboard_wallet'),
    path('inbox/', views.dashboard_inbox, name='dashboard_inbox'),
    path('assistant/', views.dashboard_assistant, name='dashboard_assistant'),
    path('comments/', views.dashboard_comments, name='dashboard_comments'),
    path("support/", views.support_view, name="dashboard_support"),

    path('accounts/login/', LoginView.as_view(), name='login'),
    path('profile/password/', views.profile_password, name='profile_password'),
    path('settings/notifications/', views.settings_notifications, name='settings_notifications'),
    path('settings/privacy/', views.settings_privacy, name='settings_privacy'),
    path('settings/security/', views.settings_security, name='settings_security'),
    path('profile/edit/', views.edit_profile, name='edit_profile'),
    path('profile/update/', views.update_profile, name='update_profile'),

    path('profile/update-password', views.update_password, name='update_password'),
    # urls.py
    path('settings/privacy/download', views.download_user_data, name='download_data'),
    path('settings/privacy/delete/', views.delete_account, name='delete_account'),

    # path('settings/privacy/delete', views.delete_account, name='delete_account'),
    # … your other routes
]
