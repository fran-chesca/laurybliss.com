from django.shortcuts import get_object_or_404, redirect
from django.contrib import messages
from django.views import View
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from inertia import render
from django.core.paginator import Paginator

from product.models import Category

@method_decorator(csrf_exempt, name='dispatch')
class CategoryListView(View):
    def get(self, request):
        search = request.GET.get("search", "")
        page = int(request.GET.get("page", 1))

        categories = Category.objects.select_related("parent").order_by('-id')
        if search:
            categories = categories.filter(name__icontains=search)

        paginator = Paginator(categories, 9)
        paginated = paginator.get_page(page)

        category_data = [
            {
                "id": cat.id,
                "name": cat.name,
                "parent": cat.parent.name if cat.parent else None,
                "category_image": request.build_absolute_uri(cat.category_image.url) if cat.category_image else None
            } for cat in paginated
        ]

        return render(request, "Admin/categories/Categories", {
            "categories": category_data,
            "pagination": {
                              "page": paginated.number,
                              "has_next": paginated.has_next(),
                              "has_prev": paginated.has_previous()
                          }}
                      )

@method_decorator(csrf_exempt, name='dispatch')
class CategoryCreateView(View):
    def get(self, request):
        parent_options = Category.objects.values("id", "name")
        return render(request, "Admin/categories/CreateCategory", {
            "parents": list(parent_options)
        })

    def post(self, request):
        name = request.POST.get("name")
        parent_id = request.POST.get("parent")
        image = request.FILES.get("category_image")
        parent = Category.objects.filter(id=parent_id).first() if parent_id else None

        Category.objects.create(
            name=name,
            parent=parent,
            category_image=image
        )
        messages.success(request, "Category created successfully")
        return redirect("/admin/categories/")

@method_decorator(csrf_exempt, name='dispatch')
class CategoryEditView(View):
    def get(self, request, pk):
        category = get_object_or_404(Category, pk=pk)
        parents = Category.objects.exclude(id=pk).values("id", "name")
        return render(request, "Admin/categories/EditCategory", {
            "category": {
                "id": category.id,
                "name": category.name,
                "parent": category.parent.id if category.parent else '',
                "category_image": request.build_absolute_uri(category.category_image.url) if category.category_image else None
            },
            "parents": list(parents)
        })

    def post(self, request, pk):
        category = get_object_or_404(Category, pk=pk)
        category.name = request.POST.get("name")
        parent_id = request.POST.get("parent")
        image = request.FILES.get("category_image")
        category.parent = Category.objects.filter(id=parent_id).first() if parent_id else None
        if image:
            category.category_image = image
        category.save()
        messages.success(request, "Category updated successfully")
        return redirect("/admin/categories/")

@method_decorator(csrf_exempt, name='dispatch')
class CategoryDeleteView(View):
    def post(self, request, pk):
        category = get_object_or_404(Category, pk=pk)
        category.delete()
        messages.success(request, "Category deleted successfully")
        return redirect("/admin/categories/")
