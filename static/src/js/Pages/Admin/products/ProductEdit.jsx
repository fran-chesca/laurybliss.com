import React, { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function EditProduct() {
    const { product, categories, groups, sellers, auth } = usePage().props;
    const role = auth?.user?.role;

    const [formData, setFormData] = useState({
        type: product.type || 'single',
        group: product.group || '',
        category: product.category || '',
        title: product.title || '',
        description: product.description || '',
        introduction: product.introduction || '',
        price: product.price || '',
        original_price: product.original_price || '',
        stock_quantity: product.stock_quantity || '',
        product_video: null,
    });

    const handleChange = (e) => {
        const { name, value, type, checked, files } = e.target;
        if (type === 'checkbox') {
            setFormData({ ...formData, [name]: checked });
        } else if (type === 'file') {
            setFormData({ ...formData, [name]: files[0] });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = new FormData();
        if (role === 'staff') {
            payload.append('stock_quantity', formData.stock_quantity);
        } else {
            Object.entries(formData).forEach(([key, value]) => {
                if (value !== null) payload.append(key, value);
            });
        }
        router.post(`/admin/products/${product.id}/edit/`, payload);
    };

    return (
        <AdminLayout>
            <div className="max-w-4xl mx-auto bg-white p-6 rounded shadow">
                <h1 className="text-2xl font-bold mb-6">Edit Product</h1>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {role === 'staff' ? (
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block mb-1 font-semibold">Type</label>
                                <select name="type" value={formData.type} onChange={handleChange} className="w-full border p-2 rounded">
                                    <option value="single">Single Product</option>
                                    <option value="grouped">Grouped Product</option>
                                </select>
                            </div>

                            {formData.type === 'grouped' && (
                                <div>
                                    <label className="block mb-1 font-semibold">Product Group</label>
                                    <select name="group" value={formData.group} onChange={handleChange} className="w-full border p-2 rounded">
                                        <option value="">Select Group</option>
                                        {groups.map(g => (
                                            <option key={g.id} value={g.id}>{g.title}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div>
                                <label className="block mb-1 font-semibold">Category</label>
                                <select name="category" value={formData.category} onChange={handleChange} className="w-full border p-2 rounded">
                                    <option value="">Select Category</option>
                                    {categories.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Price</label>
                                <input type="number" name="price" value={formData.price} onChange={handleChange} className="w-full border p-2 rounded" />
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Original Price</label>
                                <input type="number" name="original_price" value={formData.original_price} onChange={handleChange} className="w-full border p-2 rounded" />
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Stock Quantity</label>
                                <input type="number" name="stock_quantity" value={formData.stock_quantity} onChange={handleChange} className="w-full border p-2 rounded" />
                            </div>

                            <div className="col-span-2">
                                <button
                                    type="submit"
                                    className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 mt-4"
                                >
                                    Update Stock
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block mb-1 font-semibold">Type</label>
                                <select name="type" value={formData.type} onChange={handleChange} className="w-full border p-2 rounded">
                                    <option value="single">Single Product</option>
                                    <option value="grouped">Grouped Product</option>
                                </select>
                            </div>

                            {formData.type === 'grouped' && (
                                <div>
                                    <label className="block mb-1 font-semibold">Product Group</label>
                                    <select name="group" value={formData.group} onChange={handleChange} className="w-full border p-2 rounded">
                                        <option value="">Select Group</option>
                                        {groups.map(g => (
                                            <option key={g.id} value={g.id}>{g.title}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div>
                                <label className="block mb-1 font-semibold">Seller</label>
                                <select name="seller" value={formData.seller} onChange={handleChange} className="w-full border p-2 rounded">
                                    <option value="">Select Seller</option>
                                    {sellers.map(s => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Category</label>
                                <select name="category" value={formData.category} onChange={handleChange} className="w-full border p-2 rounded">
                                    <option value="">Select Category</option>
                                    {categories.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Price</label>
                                <input type="number" name="price" value={formData.price} onChange={handleChange} className="w-full border p-2 rounded" />
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Original Price</label>
                                <input type="number" name="original_price" value={formData.original_price} onChange={handleChange} className="w-full border p-2 rounded" />
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Stock Quantity</label>
                                <input type="number" name="stock_quantity" value={formData.stock_quantity} onChange={handleChange} className="w-full border p-2 rounded" />
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Title</label>
                                <input type="text" name="title" value={formData.title} onChange={handleChange} className="w-full border p-2 rounded" />
                            </div>

                            <div className="col-span-2">
                                <label className="block mb-1 font-semibold">Description</label>
                                <textarea name="description" value={formData.description} onChange={handleChange} className="w-full border p-2 rounded" rows="3" />
                            </div>

                            <div className="col-span-2">
                                <label className="block mb-1 font-semibold">Introduction</label>
                                <textarea name="introduction" value={formData.introduction} onChange={handleChange} className="w-full border p-2 rounded" rows="2" />
                            </div>

                            <div className="col-span-2">
                                <button
                                    type="submit"
                                    className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 mt-4"
                                >
                                    Update Product
                                </button>
                            </div>
                        </div>
                    )}
                </form>
            </div>
        </AdminLayout>
    );
}
