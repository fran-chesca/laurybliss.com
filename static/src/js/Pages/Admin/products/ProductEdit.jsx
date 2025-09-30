import React, { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';
import { Editor } from "@tinymce/tinymce-react";

// Local TinyMCE bundle (no API key, no CDN)
import 'tinymce/tinymce';
import 'tinymce/icons/default';
import 'tinymce/themes/silver';
import 'tinymce/models/dom';

// Plugins
import 'tinymce/plugins/advlist';
import 'tinymce/plugins/autolink';
import 'tinymce/plugins/lists';
import 'tinymce/plugins/link';
import 'tinymce/plugins/image';
import 'tinymce/plugins/charmap';
import 'tinymce/plugins/preview';
import 'tinymce/plugins/anchor';
import 'tinymce/plugins/searchreplace';
import 'tinymce/plugins/visualblocks';
import 'tinymce/plugins/code';
import 'tinymce/plugins/fullscreen';
import 'tinymce/plugins/insertdatetime';
import 'tinymce/plugins/media';
import 'tinymce/plugins/table';
import 'tinymce/plugins/help';
import 'tinymce/plugins/wordcount';

// Styles
import 'tinymce/skins/ui/oxide/skin.min.css';
import 'tinymce/skins/content/default/content.min.css';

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
                                <Editor
                                    value={formData.description}
                                    onEditorChange={(content) => setFormData({ ...formData, description: content })}
                                    init={{
                                        license_key: 'gpl',
                                        skin: false,
                                        content_css: false,
                                        height: 320,
                                        menubar: false,
                                        plugins: [
                                            'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
                                            'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
                                            'insertdatetime', 'media', 'table', 'help', 'wordcount'
                                        ],
                                        toolbar:
                                            'undo redo | blocks | bold italic underline | ' +
                                            'alignleft aligncenter alignright alignjustify | ' +
                                            'bullist numlist outdent indent | removeformat | help',
                                        content_style: 'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }'
                                    }}
                                />
                            </div>

                            <div className="col-span-2">
                                <label className="block mb-1 font-semibold">Introduction</label>
                                <textarea name="introduction" value={formData.introduction} onChange={handleChange} className="w-full border p-2 rounded" rows="2" />
                            </div>

                            <div className="col-span-2">
                                <button
                                    type="submit"
                                    className="bg-green-500 text-white px-6 py-2 rounded cursor-pointer mt-4"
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
