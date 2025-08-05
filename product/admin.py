# product/admin.py

from django.contrib import admin
from .models import Category, Product, ProductImage, Review, ProductVideo, ProductGroup
from django.utils.html import format_html


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'parent')
    search_fields = ('name',)
    list_filter = ('parent',)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'seller',
        'type',
        'group',  # Show associated group
        'category',
        'price',
        'stock_quantity',
        'average_rating_display',
        'review_count_display',
        'created_at',
    )
    list_filter = (
        'category',
        'created_at',
    )
    search_fields = ('title', 'description', 'category__name')
    prepopulated_fields = {'slug': ('title',)}
    readonly_fields = ('created_at', 'updated_at')
    date_hierarchy = 'created_at'
    ordering = ('-created_at',)

    # Add fields to control when editing a product
    fieldsets = (
        (None, {
            'fields': ('type', 'seller', 'category', 'title', 'slug', 'description', 'introduction')
        }),
        ('Pricing', {
            'fields': ('price', 'original_price')
        }),
        ('Inventory', {
            'fields': ('stock_quantity',)
        }),
        ('Grouping', {
            'fields': ('group',),
            'classes': ('collapse',)  # Makes this section collapsible
        }),
        ('Dates', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    @admin.display(description="Avg Rating")
    def average_rating_display(self, obj):
        return f"{obj.average_rating:.1f}"

    @admin.display(description="Reviews")
    def review_count_display(self, obj):
        return obj.review_count


@admin.register(ProductGroup)
class ProductGroupAdmin(admin.ModelAdmin):
    list_display = ('title', 'description')  # Removed 'created_at'
    search_fields = ('title', 'description')
    prepopulated_fields = {'slug': ('title',)}


@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = ('product', 'image_tag', 'alt')
    list_filter = ('product',)
    search_fields = ('product__title', 'alt')

    def image_tag(self, obj):
        if obj.image:
            return format_html('<img src="{}" style="max-height: 75px;"/>', obj.image.url)
        return ""
    image_tag.short_description = 'Preview'



@admin.register(ProductVideo)
class ProductVideoAdmin(admin.ModelAdmin):
    list_display = ('product', 'video_tag', 'alt')
    list_filter = ('product',)
    search_fields = ('product__title', 'alt')

    def video_tag(self, obj):
        if obj.video:
            return format_html(
                '<video src="{}" style="max-height: 75px;" controls></video>',
                obj.video.url
            )
        return ""
    video_tag.short_description = 'Preview'



@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = (
        'product',
        'author',
        'rating',
        'created_at',
    )
    list_filter = (
        'rating',
        'created_at',
    )
    search_fields = (
        'product__title',
        'author__username',
        'comment',
    )
    readonly_fields = ('created_at',)
    date_hierarchy = 'created_at'
