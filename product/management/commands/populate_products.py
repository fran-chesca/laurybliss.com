from django.core.management.base import BaseCommand
from product.factories import (
    CategoryFactory,
    ProductGroupFactory,
    ProductFactory,
    ProductImageFactory,
    ProductVideoFactory,
    ReviewFactory,
    ReviewMediaFactory,
    UserFactory
)
from users.models import User
import random

class Command(BaseCommand):
    help = 'Populates the database with sample products and related data'

    def handle(self, *args, **options):
        # Get the existing superuser
        admin = User.objects.filter(is_superuser=True).first()
        if not admin:
            self.stdout.write(self.style.ERROR('No superuser exists! Please create one first.'))
            return

        self.stdout.write(self.style.SUCCESS(f'Using existing admin: {admin.username}'))

        # Get or create regular test users (5)
        regular_users = []
        for i in range(5):
            username = f'testuser{i}'
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    'email': f'{username}@example.com',
                    'first_name': 'Test',
                    'last_name': f'User {i}',
                    'is_active': True
                }
            )
            if created:
                user.set_password('testpass123')
                user.save()
            regular_users.append(user)
            self.stdout.write(self.style.SUCCESS(f'{"Created" if created else "Found"} user: {username}'))

        # Create data
        categories = CategoryFactory.create_batch(5)
        product_groups = ProductGroupFactory.create_batch(10)

        products = []
        for i in range(30):
            # Use admin for first 15 products, then random regular users
            seller = admin if i < 15 else random.choice(regular_users)

            product = ProductFactory(
                category=random.choice(categories),
                seller=seller
            )
            products.append(product)

            # Add images and videos
            ProductImageFactory.create_batch(random.randint(1, 4), product=product)
            if random.random() > 0.7:  # 30% chance to have a video
                ProductVideoFactory(product=product)

        # Create reviews
        for product in products:
            # Determine how many reviews to create (0-8)
            num_reviews = random.randint(0, 8)

            for _ in range(num_reviews):
                # 50% chance to have an author, 50% to be anonymous
                if random.random() > 0.5:
                    ReviewFactory(
                        product=product,
                        author=random.choice(regular_users)
                    )
                else:
                    ReviewFactory(
                        product=product,
                        author=None
                    )
        self.stdout.write(self.style.SUCCESS('Successfully populated database with test data'))