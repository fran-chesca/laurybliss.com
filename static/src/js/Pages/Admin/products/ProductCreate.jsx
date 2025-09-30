import React, { useState } from "react";
import { router } from "@inertiajs/react";
import AdminLayout from "../../../Layouts/AdminLayout.jsx";
import { Editor } from "@tinymce/tinymce-react";

// Use local TinyMCE (no API key banner)
import 'tinymce/tinymce';
import 'tinymce/icons/default';
import 'tinymce/themes/silver';
import 'tinymce/models/dom';

// Core plugins we enable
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

// TinyMCE styles (so the editor looks correct when bundled)
import 'tinymce/skins/ui/oxide/skin.min.css';
import 'tinymce/skins/content/default/content.min.css';

export default function CreateProduct({ categories = [], groups = [], sellers = [] }) {
    const [form, setForm] = useState({
        type: 'single',
        title: '',
        description: '',
        introduction: '',
        category: '',
        group: '',
        price: '',
        original_price: '',
        stock_quantity: 0,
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
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Product Description
                    </label>
                    <Editor
                        value={form.description}
                        onEditorChange={(content) => setForm({ ...form, description: content })}
                        init={{
                            license_key: 'gpl',
                            // We import TinyMCE skin/content CSS via ESM, so disable auto-loading
                            // to prevent missing assets/paths under Vite.
                            skin: false,
                            content_css: false,
                            height: 320,
                            menubar: false,
                            plugins: [
                                "advlist", "autolink", "lists", "link", "image", "charmap", "preview",
                                "anchor", "searchreplace", "visualblocks", "code", "fullscreen",
                                "insertdatetime", "media", "table", "help", "wordcount"
                            ],
                            toolbar:
                                "undo redo | blocks | bold italic underline | " +
                                "alignleft aligncenter alignright alignjustify | " +
                                "bullist numlist outdent indent | removeformat | help",
                            content_style: 'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }'
                        }}
                    />
                </div>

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
