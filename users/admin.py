from django.contrib import admin, messages
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.urls import reverse
from django.utils.html import format_html
from django.db.models import Q
from .models import User

def delete_selected_users(modeladmin, request, queryset):
    """Admin action to delete one or many users safely.

    - Skips superusers and the current user to prevent lockout.
    - Uses ModelAdmin.delete_queryset to leverage admin logging/cascades.
    """
    # Identify protected users (superusers and the acting user)
    protected_q = Q(is_superuser=True)
    if request.user.is_authenticated:
        protected_q |= Q(pk=request.user.pk)

    protected = queryset.filter(protected_q)
    deletable = queryset.exclude(pk__in=list(protected.values_list('pk', flat=True)))

    deleted_count = deletable.count()
    skipped_count = protected.count()

    if deleted_count:
        modeladmin.delete_queryset(request, deletable)
        messages.success(request, f"{deleted_count} utilisateur(s) supprimé(s) avec succès.")
    if skipped_count:
        messages.warning(request, f"{skipped_count} utilisateur(s) non supprimé(s) (superadmin ou vous-même).")
    if not deleted_count and not skipped_count:
        messages.info(request, "Aucun utilisateur sélectionné.")


delete_selected_users.short_description = "Supprimer les utilisateurs sélectionnés"


class UserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'is_active', 'is_staff', 'is_approved', 'row_actions')
    list_filter = ('is_staff', 'is_superuser', 'is_active')
    actions = [delete_selected_users]
    actions_on_top = True
    actions_on_bottom = True

    @admin.display(description="Actions")
    def row_actions(self, obj):
        """Per-row delete link for quick single deletion (with confirm)."""
        url = reverse('admin:users_user_delete', args=[obj.pk])
        return format_html(
            '<a class="button" style="color:#b91c1c" '
            'href="{}" title="Supprimer" '
            'onclick="return confirm(\'Supprimer cet utilisateur ?\')">Supprimer</a>',
            url,
        )

admin.site.register(User, UserAdmin)
