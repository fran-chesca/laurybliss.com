import React, { useState } from 'react';
import { router,Link } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function EditCategory({ category, parents }) {
    const [form, setForm] = useState({
        name: category.name || '',
        parent: category.parent || '',
        category_image: null,
    });

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (files) {
            setForm({ ...form, category_image: files[0] });
        } else {
            setForm({ ...form, [name]: value });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData();
        Object.entries(form).forEach(([key, value]) => {
            if (value) formData.append(key, value);
        });

        router.post(`/admin/categories/${category.id}/edit/`, formData, { forceFormData: true });
    };

    return (
        <AdminLayout>
            <h1 className="text-2xl font-bold mb-4 text-[#2f365f]">Edit Category</h1>
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow space-y-4" encType="multipart/form-data">
                <div>
                    <label className="block mb-1 font-semibold">Name</label>
                    <input type="text" name="name" value={form.name} onChange={handleChange} className="w-full border px-3 py-2 rounded" required />
                </div>
                <div>
                    <label className="block mb-1 font-semibold">Parent Category</label>
                    <select name="parent" value={form.parent} onChange={handleChange} className="w-full border px-3 py-2 rounded">
                        <option value="">-- No Parent --</option>
                        {parents.map(parent => (
                            <option key={parent.id} value={parent.id}>{parent.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block mb-1 font-semibold">Category Image</label>
                    <input type="file" name="category_image" accept="image/*" onChange={handleChange} className="w-full" />
                    {category.category_image && (
                        <img src={category.category_image} alt={form.name} className="w-20 h-20 mt-2 rounded" />
                    )}
                </div>
                <button type="submit" className="bg-orange-500 text-white px-4 py-2 mx-2 rounded hover:bg-orange-600">
                    Update Category
                </button>
                <button>
                    <Link href={`/admin/categories/`} className="text-gray-500 bg-green-500 px-4 py-2 rounded hover:underline">
                        Cancel
                    </Link>
                </button>
            </form>
        </AdminLayout>
    );
}
