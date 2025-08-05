import React, { useEffect, useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function CategoryGallery() {
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        fetch('/admin/categories/')
            .then(res => res.json())
            .then(data => setCategories(data.categories || []));
    }, []);

    return (
        <AdminLayout>
            <h1 className="text-3xl font-bold text-[#2f365f] mb-6">Category Catalog</h1>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {categories.map(cat => (
                    <div key={cat.id} className="bg-white p-4 rounded shadow text-center">
                        {cat.category_image && (
                            <img src={cat.category_image} alt={cat.name} className="w-24 h-24 mx-auto object-cover rounded-full mb-2" />
                        )}
                        <h3 className="font-bold">{cat.name}</h3>
                        {cat.parent && <p className="text-sm text-gray-500">Parent: {cat.parent}</p>}
                    </div>
                ))}
            </div>
        </AdminLayout>
    );
}
