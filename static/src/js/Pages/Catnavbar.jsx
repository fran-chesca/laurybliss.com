// src/Pages/components/Catnavbar.jsx
import React from 'react';
import { Link, usePage } from '@inertiajs/react';

/** ---------- column with parent + children --------- */
const CategoryColumn = ({ title, categories = [], onClick, activeCategory }) => (
    <div>
        <h4 className="font-bold text-gray-800 mb-3 uppercase text-sm">{title}</h4>

        <ul className="space-y-2 text-sm text-gray-600">
            {categories.map((parent) => (
                <li key={parent.id} className="mb-3">
                    <p className="text-sm font-semibold text-gray-700 mb-1">{parent.name}</p>

                    <ul className="pl-3  space-y-1">
                        {(parent.children || []).map((child) => (
                            <li key={child.id}>
                                <button
                                    type="button"
                                    onClick={() => onClick(child.name)}
                                    className={`text-left w-full ${
                                        activeCategory === child.name ? 'font-bold cursor-pointer text-black' : 'text-gray-600 cursor-pointer hover:text-gray-900'
                                    }`}
                                >
                                    {child.name}
                                </button>
                            </li>
                        ))}
                    </ul>
                </li>
            ))}
        </ul>
    </div>
);

/** ---------------- main mega menu ------------------ */
export default function Catnavbar({
                                      visible,
                                      onMouseEnter,
                                      onMouseLeave,
                                      activeCategory,
                                      setActiveCategory,
                                  }) {
    const {
        navbarCategories: categories = [],               // array of parent objects
        productsByNavbarCategory = {},                   // mapping childName => [products]
    } = usePage().props;

    if (!visible) return null;

    // decide products to show
    const allProducts = Object.values(productsByNavbarCategory).flat() || [];
    const displayedProducts = activeCategory
        ? productsByNavbarCategory[activeCategory] || []
        : allProducts;

    return (
        <div
            className="absolute top-9 -left-20 w-screen bg-white z-30 shadow-2xl border-t border-gray-200 transition-opacity duration-200 ease-in-out"
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
        >
            <div className="px-8 py-4">
                <div className="flex h-[550px] overflow-hidden">
                    {/* category column */}
                    <div className="w-64 p-4 border-r overflow-y-auto max-h-full scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100">
                        <CategoryColumn
                            title="Toutes les catégories"
                            categories={categories}
                            onClick={setActiveCategory}
                            activeCategory={activeCategory}
                        />
                    </div>

                    {/* product column */}
                    <div className="flex-[3] p-6 overflow-x-auto min-w-[1040px]">
                        <h2 className="text-lg font-bold text-gray-800 mb-4">
                            {activeCategory ? `${activeCategory} Products` : 'All Products'}
                        </h2>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                            {displayedProducts.map((product) => (
                                <Link
                                    key={product.id}
                                    href={`/products/${product.slug}`}
                                    className="text-center"
                                >
                                    <img
                                        src={product.image_url || '/placeholder.jpg'}
                                        alt={product.title}
                                        className="w-24 h-24 rounded-full object-cover mx-auto hover:scale-105 transition-transform"
                                    />
                                    <p className="text-xs mt-2 text-gray-700 font-medium">
                                        {product.title}
                                    </p>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
