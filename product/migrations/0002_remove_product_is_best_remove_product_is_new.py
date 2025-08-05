

from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('product', '0001_initial'),
    ]

    operations = [
        migrations.RemoveField(
            model_name='product',
            name='is_best',
        ),
        migrations.RemoveField(
            model_name='product',
            name='is_new',
        ),
    ]
