import React, { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';

/** ---------- column with parent + children --------- */
const CategoryColumn = ({ title, categories, onClick, activeCategory }) => (
    <div>
        <h4 className="font-bold text-gray-800 mb-3 uppercase text-sm">{title}</h4>

        <ul className="space-y-2 text-sm text-gray-600">
            {Object.entries(categories).map(([parent, subcategories]) => (
                <li key={parent}>
                    <p className="text-sm font-semibold text-gray-700 mb-1">{parent.name}</p>

                    <ul className="pl-3 space-y-1">
                        {Object.keys(subcategories).map((child) => (
                            <li
                                key={child.name}
                                onClick={() => onClick(child.name)}
                                className={`cursor-pointer ${activeCategory === child.name
                                    ? 'font-bold text-black'
                                    : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                {child.name}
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

    // Catnavbar.jsx
    const {
        navbarCategories: categories = {},
        productsByNavbarCategory: productsByCategory = {}
    } = usePage().props;


    if (!visible) return null;

    /* decide what to show in the product pane */
    const allProducts = Object.values(productsByCategory).flat();
    const displayedProducts = activeCategory
        ? productsByCategory[activeCategory] || []  // ✅ Use productsByCategory
        : allProducts;

    return (
        <div
            className="absolute top-full left-0 w-screen bg-white z-50 shadow-2xl border-t
                 border-gray-200 transition-opacity duration-200 ease-in-out"
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
        >
            <div className="px-8 py-4">
                <div className="flex h-[400px] overflow-hidden">
                    {/* ------------ category column -------------- */}
                    <div className="w-64 p-4 border-r overflow-y-auto max-h-[400px] scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100">
                        <CategoryColumn
                            title="Toutes les catégories"
                            categories={categories}
                            onClick={setActiveCategory}
                            activeCategory={activeCategory}
                        />
                    </div>

                    {/* -------------- product column ------------- */}
                    <div className="flex-[3] p-6 overflow-x-auto min-w-[1040px]">
                        <h2 className="text-lg font-bold text-gray-800 mb-4">
                            {activeCategory ? `${activeCategory} Products` : 'All Products'}
                        </h2>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                            {displayedProducts.map((product) => (
                                <Link
                                    key={product.slug}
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
