import React from 'react';
import { usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function ProductGroupDetail() {
    const { group, products } = usePage().props;

    return (
        <AdminLayout>
            <div className="max-w-6xl mx-auto bg-white p-6 rounded shadow">
                <h1 className="text-3xl font-bold mb-4 text-[#2f365f]">{group.title}</h1>

                <div className="mb-6 space-y-2">
                    <p><strong>Category:</strong> {group.category}</p>
                    <p><strong>Description:</strong> {group.description}</p>
                    {group.introduction && (
                        <p><strong>Introduction:</strong> {group.introduction}</p>
                    )}
                    {group.video && (
                        <div className="mt-4">
                            <video controls className="w-full max-w-lg rounded">
                                <source src={group.video} type="video/mp4" />
                            </video>
                        </div>
                    )}
                </div>

                <h2 className="text-2xl font-semibold mt-8 mb-4 text-[#2f365f]">Grouped Products</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {products.length > 0 ? products.map(product => (
                        <div key={product.id} className="border rounded p-4 shadow-sm">
                            <h3 className="text-lg font-bold">{product.title}</h3>
                            <p className="text-sm text-gray-700">Price: ${product.price}</p>
                            {product.original_price && (
                                <p className="text-sm text-gray-500 line-through">
                                    Original: ${product.original_price}
                                </p>
                            )}
                            <p className="text-sm">Category: {product.category}</p>
                            <p className="text-sm">Seller: {product.seller}</p>
                            <p className="text-sm">Stock: {product.stock_quantity}</p>
                        </div>
                    )) : (
                        <p className="text-gray-500 col-span-full">No products in this group.</p>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
