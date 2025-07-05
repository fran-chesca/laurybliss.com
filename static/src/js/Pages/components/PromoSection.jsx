import React from 'react';
import { Link } from '@inertiajs/react';

const PromoSection = ({ productsByCategory }) => {
    // Get first two top-level categories
    const categoryNames = Object.keys(productsByCategory || {}).filter(key => key !== '__all__').slice(0, 2);

    const getFirstImageAndCategoryLink = (categoryName) => {
        const subcategories = productsByCategory[categoryName] || {};
        const subcatKeys = Object.keys(subcategories).filter(k => k !== '__all__');

        for (const subcat of subcatKeys) {
            const products = subcategories[subcat];
            if (products?.length > 0) {
                return {
                    imageUrl: products[0].image_url,
                    categoryName,
                };
            }
        }

        return {
            imageUrl: '', // fallback
            categoryName,
        };
    };

    const firstPromo = getFirstImageAndCategoryLink(categoryNames[0]);
    const secondPromo = getFirstImageAndCategoryLink(categoryNames[1]);

    return (
        <div className="flex flex-col md:flex-row w-full h-[520px]">
            <PromoCard image={firstPromo.imageUrl} category={firstPromo.categoryName} />
            <PromoCard image={secondPromo.imageUrl} category={secondPromo.categoryName} />
        </div>
    );
};

const PromoCard = ({ image, category }) => (
    <div className="relative w-full h-full overflow-hidden mt-3">
        <img
            src={image}
            alt={category}
            className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 flex items-center justify-center">
            <Link
                href={`/products?category=${encodeURIComponent(category)}`}
                className="w-48 relative border border-black py-2 text-center uppercase font-bold overflow-hidden group bg-black text-white"
            >
                <span className="relative z-10 transition-colors duration-300 group-hover:text-black">
                    Shop {category}
                </span>
                <span className="absolute inset-0 bg-white transform scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
        </div>
    </div>
);

export default PromoSection;
