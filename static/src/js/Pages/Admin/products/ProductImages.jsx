import React, { useState, useEffect } from 'react';
import { router, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function ProductImages({ products, selected_product, images }) {
    const [selectedProductId, setSelectedProductId] = useState(selected_product || '');
    const [imageFile, setImageFile] = useState(null);
    const [altText, setAltText] = useState('');

    // Navigate when product changes
    const handleProductChange = (e) => {
        const productId = e.target.value;
        setSelectedProductId(productId);
        if (productId) {
            router.get(`/admin/products/images/?product=${productId}`);
        }
    };

    const handleImageChange = (e) => {
        setImageFile(e.target.files[0]);
    };

    const handleImageUpload = (e) => {
        e.preventDefault();
        if (!selectedProductId || !imageFile) return;

        const formData = new FormData();
        formData.append('product_id', selectedProductId);
        formData.append('image', imageFile);
        formData.append('alt', altText);

        router.post('/admin/products/images/upload/', formData, {
            forceFormData: true,
            preserveScroll: true,
        });

        setImageFile(null);
        setAltText('');
    };

    const handleDelete = (imageId) => {
        if (confirm("Are you sure you want to delete this image?")) {
            router.post(`/admin/products/images/${imageId}/delete/`);
        }
    };

    return (
        <AdminLayout>
            <h1 className="text-2xl font-bold mb-6">Manage Product Images</h1>

            <div className="mb-6 bg-white p-6 rounded shadow">
                <label className="block font-medium mb-2">Select Product</label>
                <select
                    value={selectedProductId}
                    onChange={handleProductChange}
                    className="w-full p-2 border rounded mb-4"
                >
                    <option value="">-- Choose Product --</option>
                    {products.map((p) => (
                        <option key={p.id} value={p.id}>
                            {p.title}
                        </option>
                    ))}
                </select>

                {selectedProductId && (
                    <form onSubmit={handleImageUpload} className="space-y-4">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="block"
                        />
                        <input
                            type="text"
                            placeholder="Alt text (optional)"
                            value={altText}
                            onChange={(e) => setAltText(e.target.value)}
                            className="block w-full p-2 border rounded"
                        />
                        <button
                            type="submit"
                            className="bg-orange-500 text-white px-4 py-2 rounded"
                        >
                            Upload Image
                        </button>
                    </form>
                )}
            </div>

            {images && images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {images.map((img) => (
                        <div
                            key={img.id}
                            className="bg-white p-3 rounded shadow text-center"
                        >
                            <img
                                src={img.image}
                                alt={img.alt}
                                className="w-full h-32 object-cover mb-2 rounded"
                            />
                            <p className="text-xs text-gray-600">{img.alt}</p>
                            <button
                                onClick={() => handleDelete(img.id)}
                                className="mt-2 text-red-500 text-sm hover:underline"
                            >
                                Delete
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </AdminLayout>
    );
}
