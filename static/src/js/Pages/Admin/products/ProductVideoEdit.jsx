// resources/js/Pages/Admin/ProductVideoEdit.jsx
import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function ProductVideoEdit({ video, products }) {
    const [form, setForm] = useState({
        product: video.product || '',
        video: null,
        alt: video.alt || '',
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
        if (form.video) formData.append("video", form.video);
        formData.append("alt", form.alt);
        router.post(`/admin/product-videos/${video.id}/edit/`, formData);
    };

    return (
        <AdminLayout title="Edit Product Video">
            <h1 className="text-2xl font-bold mb-4">Edit Product Video</h1>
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

                {video.video_url && (
                    <video src={video.video_url} controls className="w-40 mb-2" />
                )}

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

                <button type="submit" className="bg-green-500 text-white px-4 py-2">
                    Update Video
                </button>
            </form>
        </AdminLayout>
    );
}
