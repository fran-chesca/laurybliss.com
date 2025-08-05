import React, { useState } from "react";
import { router } from "@inertiajs/react";
import AdminLayout from "../../../Layouts/AdminLayout.jsx";

export default function CreateProduct({ categories = [], groups = [], sellers = [] }) {
    const [form, setForm] = useState({
        type: 'single',
        title: '',
        description: '',
        introduction: '',
        category: '',
        group: '',
        seller: '',
        price: '',
        original_price: '',
        stock_quantity: 0,
        product_video: null,
    });

    const handleChange = (e) => {
        const { name, value, type, checked, files } = e.target;
        if (type === "checkbox") {
            setForm({ ...form, [name]: checked });
        } else if (type === "file") {
            setForm({ ...form, [name]: files[0] });
        } else {
            setForm({ ...form, [name]: value });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = new FormData();
        Object.entries(form).forEach(([key, value]) => {
            if (value !== null) {
                payload.append(key, value);
            }
        });
        router.post("/admin/products/create/", payload);
    };

    return (
        <AdminLayout>
            <h2 className="text-2xl font-bold mb-4">Add Product</h2>
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <select name="type" value={form.type} onChange={handleChange} className="p-2 border rounded">
                        <option value="single">Single Product</option>
                        <option value="grouped">Grouped Product</option>
                    </select>

                    {form.type === "grouped" && (
                        <select name="group" value={form.group} onChange={handleChange} className="p-2 border rounded">
                            <option value="">-- Select Product Group --</option>
                            {groups.map(group => (
                                <option key={group.id} value={group.id}>{group.title}</option>
                            ))}
                        </select>
                    )}

                    <input
                        type="text"
                        name="title"
                        placeholder="Product Title"
                        value={form.title}
                        onChange={handleChange}
                        className="p-2 border rounded"
                        required
                    />

                    <input
                        type="number"
                        name="price"
                        placeholder="Price"
                        value={form.price}
                        onChange={handleChange}
                        className="p-2 border rounded"
                        required
                    />

                    <input
                        type="number"
                        name="original_price"
                        placeholder="Original Price"
                        value={form.original_price}
                        onChange={handleChange}
                        className="p-2 border rounded"
                    />

                    <input
                        type="number"
                        name="stock_quantity"
                        placeholder="Stock Quantity"
                        value={form.stock_quantity}
                        onChange={handleChange}
                        className="p-2 border rounded"
                    />

                    <select
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                        className="p-2 border rounded"
                        required
                    >
                        <option value="">-- Select Category --</option>
                        {categories.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>

                    <select
                        name="seller"
                        value={form.seller}
                        onChange={handleChange}
                        className="p-2 border rounded"
                        required
                    >
                        <option value="">-- Select Seller (Author) --</option>
                        {sellers.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                    </select>

                    <input
                        type="file"
                        name="product_video"
                        onChange={handleChange}
                        className="p-2 border"
                    />

                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            name="is_new"
                            checked={form.is_new}
                            onChange={handleChange}
                        />
                        <span>New Arrival</span>
                    </label>

                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            name="is_best"
                            checked={form.is_best}
                            onChange={handleChange}
                        />
                        <span>Best Seller</span>
                    </label>
                </div>

                <textarea
                    name="description"
                    placeholder="Product Description"
                    value={form.description}
                    onChange={handleChange}
                    className="w-full p-2 border rounded"
                    rows={4}
                />

                <textarea
                    name="introduction"
                    placeholder="Product Introduction"
                    value={form.introduction}
                    onChange={handleChange}
                    className="w-full p-2 border rounded"
                    rows={3}
                />

                <button
                    type="submit"
                    className="bg-orange-600 text-white px-6 py-2 rounded"
                >
                    Create Product
                </button>
            </form>
        </AdminLayout>
    );
}
