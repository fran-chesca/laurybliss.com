import factory
from factory import fuzzy
from faker import Faker
from users.models import User
from .models import Category, ProductGroup, Product, ProductImage, ProductVideo, Review, ReviewMedia
import random
from decimal import Decimal

fake = Faker()

# Helper functions
def random_concerns():
    concerns = ['acne', 'ageing', 'blackheads', 'dark circles', 'dullness',
                'oiliness', 'pores', 'redness', 'dryness', 'sensitivity']
    return random.sample(concerns, k=random.randint(1, 3))

def random_skin_type():
    return random.choice(['dry', 'oily', 'combination', 'normal', 'sensitive'])

# Factories
class CategoryFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Category

    name = factory.LazyAttribute(lambda _: fake.unique.word().capitalize() + " Care")
    parent = None  # You can modify this to create hierarchies if needed

class UserFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = User

    username = factory.Sequence(lambda n: f'testuser{n}')  # Changed from 'user' to 'testuser'
    email = factory.LazyAttribute(lambda obj: f'{obj.username}@example.com')
    password = factory.PostGenerationMethodCall('set_password', 'testpass123')
    first_name = factory.Faker('first_name')
    last_name = factory.Faker('last_name')
    is_active = True

class ProductGroupFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = ProductGroup

    title = factory.LazyAttribute(lambda _: fake.sentence(nb_words=4).replace('.', ''))
    description = factory.LazyAttribute(lambda _: fake.paragraph(nb_sentences=5))
    introduction = factory.LazyAttribute(lambda _: fake.paragraph(nb_sentences=3))
    price = fuzzy.FuzzyDecimal(10.0, 200.0, precision=2)
    original_price = factory.LazyAttribute(lambda obj: obj.price * Decimal(random.uniform(1.1, 1.5)))
    stock_quantity = fuzzy.FuzzyInteger(0, 100)

    @factory.lazy_attribute
    def product_image(self):
        # This won't actually create an image file, but will set the field
        return 'products/sample.jpg'

class ProductFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Product

    seller = factory.SubFactory(UserFactory)
    category = factory.SubFactory(CategoryFactory)
    title = factory.LazyAttribute(lambda _: fake.sentence(nb_words=3).replace('.', ''))
    description = factory.LazyAttribute(lambda _: fake.paragraph(nb_sentences=8))
    price = fuzzy.FuzzyDecimal(5.0, 150.0, precision=2)
    original_price = factory.LazyAttribute(lambda obj: obj.price * Decimal(random.uniform(1.1, 1.3)))
    introduction = factory.LazyAttribute(lambda _: fake.paragraph(nb_sentences=2))
    stock_quantity = fuzzy.FuzzyInteger(0, 50)
    type = fuzzy.FuzzyChoice(['single', 'grouped'])

    @factory.post_generation
    def group(self, create, extracted, **kwargs):
        if not create:
            return

        if self.type == 'grouped' and not extracted:
            self.group = ProductGroupFactory()
            self.save()

class ProductImageFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = ProductImage

    product = factory.SubFactory(ProductFactory)
    image = factory.django.ImageField(filename='product_image.jpg')
    alt = factory.LazyAttribute(lambda _: fake.sentence(nb_words=3))

class ProductVideoFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = ProductVideo

    product = factory.SubFactory(ProductFactory)
    video = factory.django.FileField(filename='product_video.mp4')
    alt = factory.LazyAttribute(lambda _: fake.sentence(nb_words=3))

class ReviewFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Review

    product = factory.SubFactory(ProductFactory)
    author = None  # Default to None (anonymous)
    rating = fuzzy.FuzzyInteger(1, 5)
    review_title = factory.LazyAttribute(lambda _: fake.sentence(nb_words=6))
    review_description = factory.LazyAttribute(lambda _: fake.paragraph(nb_sentences=3))
    comment = factory.LazyAttribute(lambda _: fake.paragraph(nb_sentences=5))

    @factory.lazy_attribute
    def email(self):
        return self.author.email if self.author else fake.email()

    age = fuzzy.FuzzyChoice(['18-24', '25-34', '35-44', '45-54', '55+'])
    skin_type = factory.LazyFunction(random_skin_type)
    concerns = factory.LazyFunction(random_concerns)

class ReviewMediaFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = ReviewMedia

    review = factory.SubFactory(ReviewFactory)
    file = factory.django.FileField(filename='review_media.jpg')