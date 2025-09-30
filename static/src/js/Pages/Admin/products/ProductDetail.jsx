import React from 'react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';
import DOMPurify from 'dompurify';

export default function ProductDetail({ product }) {
    return (
        <AdminLayout>
            <div className="max-w-3xl mx-auto bg-white p-6 rounded shadow">
                <h1 className="text-2xl font-bold text-orange-600 mb-4">{product.title}</h1>
                <p><strong>Category:</strong> {product.category}</p>
                <div className="mt-2">
                    <strong>Description:</strong>
                    <div
                        className="mt-1 border rounded p-3 prose max-w-none"
                        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(product.description || '') }}
                    />
                </div>
                <p><strong>Introduction:</strong> {product.introduction}</p>
                <p><strong>Price:</strong> ${product.price}</p>
                {product.original_price && (
                    <p><strong>Original Price:</strong> ${product.original_price}</p>
                )}
                <p><strong>Stock:</strong> {product.stock_quantity}</p>
                <p><strong>Seller:</strong> {product.seller}</p>
                <p><strong>Created At:</strong> {product.created_at}</p>

                {product.video_url && (
                    <div className="mt-4">
                        <strong>Product Video:</strong>
                        <video src={product.video_url} controls className="mt-2 w-full rounded" />
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
