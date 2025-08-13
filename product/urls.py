from django.urls import path
from . import views


urlpatterns = [
    path('reviews/<int:review_id>/update/', views.update_review, name='update_review'),
    path('reviews/<int:review_id>/delete/', views.delete_review, name='delete_review'),
    path('<slug:slug>/review/', views.show_review_form, name='review_form'),
    path('', views.product_list, name='product_list'),
    path('<slug:slug>/', views.product_detail, name='product_detail'),  # ← keep this at the end
    path('api/autocomplete/', views.product_autocomplete, name='product-autocomplete'),
    path('api/products/suggestions/', views.product_suggestions, name='product_suggestions'),
    path('api/product-videos/', views.product_video_list, name='product_video_list'),
    path('api/wishlist/', views.add_to_wishlist, name='add_to_wishlist'),

]
