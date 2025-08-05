import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

const CONCERN_CHOICES = [
    'acne',
    'ageing',
    'redness',
    'dryness',
    'hyperpigmentation',
    'sensitivity',
];

export default function ReviewCreate({ products }) {
    const [form, setForm] = useState({
        product: '',
        rating: '',
        review_title: '',
        review_description: '',
        comment: '',
        email: '',
        age: '',
        skin_type: '',
        concerns: [],
        media_files: [],
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        if (type === 'checkbox') {
            const updated = checked
                ? [...form.concerns, value]
                : form.concerns.filter((c) => c !== value);
            setForm((prev) => ({ ...prev, concerns: updated }));
        } else {
            setForm((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleFiles = (e) => {
        setForm((prev) => ({ ...prev, media_files: Array.from(e.target.files) }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData();

        Object.entries(form).forEach(([key, value]) => {
            if (key === 'concerns') {
                formData.append(key, JSON.stringify(value));
            } else if (key === 'media_files') {
                value.forEach((file) => formData.append('media_files', file));
            } else {
                formData.append(key, value);
            }
        });

        router.post('/admin/reviews/create/', formData, {
            forceFormData: true,
        });
    };

    return (
        <AdminLayout>
            <div className="max-w-3xl mx-auto bg-white p-6 rounded shadow">
                <h2 className="text-2xl font-bold mb-4 text-orange-500">Create Review</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <select name="product" value={form.product} onChange={handleChange} className="w-full border rounded px-3 py-2" required>
                        <option value="">Select a product</option>
                        {products.map((p) => (
                            <option key={p.id} value={p.id}>{p.title}</option>
                        ))}
                    </select>

                    <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="Email" className="w-full border rounded px-3 py-2" required />

                    <input type="text" name="review_title" value={form.review_title} onChange={handleChange} placeholder="Review Title" className="w-full border rounded px-3 py-2" />

                    <textarea name="review_description" value={form.review_description} onChange={handleChange} placeholder="Review Description" className="w-full border rounded px-3 py-2" />

                    <textarea name="comment" value={form.comment} onChange={handleChange} placeholder="Comment (optional)" className="w-full border rounded px-3 py-2" />

                    <input type="number" name="rating" value={form.rating} onChange={handleChange} placeholder="Rating (1-5)" min={1} max={5} className="w-full border rounded px-3 py-2" />

                    <input type="text" name="age" value={form.age} onChange={handleChange} placeholder="Age (optional)" className="w-full border rounded px-3 py-2" />

                    <input type="text" name="skin_type" value={form.skin_type} onChange={handleChange} placeholder="Skin Type (optional)" className="w-full border rounded px-3 py-2" />

                    <div>
                        <label className="block mb-2 font-semibold">Concerns</label>
                        <div className="flex flex-wrap gap-3">
                            {CONCERN_CHOICES.map((concern) => (
                                <label key={concern} className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        name="concerns"
                                        value={concern}
                                        checked={form.concerns.includes(concern)}
                                        onChange={handleChange}
                                    />
                                    <span>{concern}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block mb-1 font-semibold">Upload Media</label>
                        <input type="file" accept="image/*,video/*" multiple onChange={handleFiles} className="w-full border rounded px-3 py-2" />
                    </div>

                    <button type="submit" className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600">
                        Submit Review
                    </button>
                </form>
            </div>
        </AdminLayout>
    );
}
