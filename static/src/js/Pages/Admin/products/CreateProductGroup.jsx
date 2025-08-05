import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function ProductGroupCreate({ categories }) {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        introduction: '',
        product_video: null,
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFile = (e) => {
        setFormData(prev => ({ ...prev, product_video: e.target.files[0] }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const data = new FormData();
        for (let key in formData) {
            if (formData[key]) data.append(key, formData[key]);
        }
        router.post('/admin/product-groups/create/', data);
    };

    return (
        <AdminLayout>
            <h1 className="text-2xl font-bold mb-4">Create Product Group</h1>
            <form onSubmit={handleSubmit} className="bg-white p-6 shadow rounded space-y-4">
                <input
                    type="text"
                    name="title"
                    placeholder="Title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    className="w-full p-2 border rounded"
                />
                <textarea
                    name="description"
                    placeholder="Description"
                    value={formData.description}
                    onChange={handleChange}
                    className="w-full p-2 border rounded"
                />
                <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                    className="w-full p-2 border rounded"
                >
                    <option value="">Select Category</option>
                    {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                </select>
                <textarea
                    name="introduction"
                    placeholder="Introduction (Optional)"
                    value={formData.introduction}
                    onChange={handleChange}
                    className="w-full p-2 border rounded"
                />
                <input
                    type="file"
                    name="product_video"
                    accept="video/*"
                    onChange={handleFile}
                    className="w-full"
                />
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
                    Create Group
                </button>
            </form>
        </AdminLayout>
    );
}
