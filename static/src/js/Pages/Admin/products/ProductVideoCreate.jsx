// resources/js/Pages/Admin/ProductVideoCreate.jsx
import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function ProductVideoCreate({ products }) {
    const [form, setForm] = useState({
        product: '',
        video: null,
        alt: '',
    });

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        setForm({
            ...form,
            [name]: files ? files[0] : value
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append("product", form.product);
        formData.append("video", form.video);
        formData.append("alt", form.alt);
        router.post("/admin/product-videos/create/", formData);
    };

    return (
        <AdminLayout title="Add Product Video">
            <h1 className="text-2xl font-bold mb-4">Add Product Video</h1>
            <form onSubmit={handleSubmit} className="space-y-4" encType="multipart/form-data">
                <select
                    name="product"
                    value={form.product}
                    onChange={handleChange}
                    className="w-full border p-2"
                >
                    <option value="">Select Product</option>
                    {products.map((p) => (
                        <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                </select>

                <input
                    type="file"
                    name="video"
                    accept="video/*"
                    onChange={handleChange}
                    className="w-full border p-2"
                />

                <input
                    type="text"
                    name="alt"
                    value={form.alt}
                    onChange={handleChange}
                    placeholder="Alt text"
                    className="w-full border p-2"
                />

                <button type="submit" className="bg-green-500 text-white cursor-pointer px-4 py-2">
                    Save Video
                </button>
            </form>
        </AdminLayout>
    );
}
