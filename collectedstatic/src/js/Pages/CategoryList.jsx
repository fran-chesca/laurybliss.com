// resources/js/Pages/CategoryList.jsx
import React from 'react';
import { Link, Head } from '@inertiajs/react';

const CategoryList = ({ categories }) => {
    return (
        <>
            <Head title="All Categories" />
            <div className="bg-white p-6 rounded-lg shadow-md mt-20">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-semibold">All Categories</h2>
                    <Link href="/" className="text-green-600 hover:underline">← Back to Home</Link>
                </div>

                <div className="grid grid-cols-4 md:grid-cols-6 gap-6">
                    {categories.map(category => (
                        <Link
                            key={category.id}
                            href={`/products?category=${encodeURIComponent(category.name)}`}
                            className="flex flex-col items-center text-center group"
                        >
                            <div className="w-full aspect-square bg-gray-100 border border-gray-200 group-hover:border-green-600 overflow-hidden rounded-lg shadow-sm mb-2 transition-all duration-200">
                                {category.category_image ? (
                                    <img
                                        src={category.category_image}
                                        alt={category.name}
                                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                                        No Image
                                    </div>
                                )}
                            </div>
                            <p className="text-sm font-medium truncate">{category.name}</p>
                        </Link>
                    ))}
                </div>
            </div>
        </>
    );
};

export default CategoryList;
