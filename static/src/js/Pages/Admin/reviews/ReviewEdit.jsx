// resources/js/Pages/Admin/ReviewEdit.jsx
import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function ReviewEdit({ review }) {
    const [form, setForm] = useState({
        review_title: review.review_title,
        review_description: review.review_description,
        comment: review.comment,
        email: review.email,
        age: review.age,
        skin_type: review.skin_type,
        rating: review.rating,
        concerns: review.concerns || [],
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleConcernsChange = (e) => {
        const { value, checked } = e.target;
        setForm(prev => ({
            ...prev,
            concerns: checked
                ? [...prev.concerns, value]
                : prev.concerns.filter((c) => c !== value)
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData();
        Object.entries(form).forEach(([key, value]) => {
            if (Array.isArray(value)) {
                value.forEach((v) => formData.append(`${key}[]`, v));
            } else {
                formData.append(key, value);
            }
        });

        router.post(`/admin/reviews/${review.id}/edit/`, formData, {
            forceFormData: true,
        });
    };

    const concernOptions = [
        'acne',
        'ageing',
        // Add more options if needed
    ];

    return (
        <AdminLayout>
            <div className="max-w-3xl mx-auto p-6 bg-white rounded shadow">
                <h2 className="text-2xl font-bold mb-4 text-orange-600">Edit Review for {review.product.title}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">

                    <Input label="Title" name="review_title" value={form.review_title} onChange={handleChange} />
                    <Textarea label="Description" name="review_description" value={form.review_description} onChange={handleChange} />
                    <Textarea label="Comment" name="comment" value={form.comment} onChange={handleChange} />
                    <Input label="Email" name="email" value={form.email} onChange={handleChange} />
                    <Input label="Age" name="age" value={form.age} onChange={handleChange} />
                    <Input label="Skin Type" name="skin_type" value={form.skin_type} onChange={handleChange} />

                    <div>
                        <label className="block text-sm font-medium mb-1">Rating</label>
                        <select name="rating" value={form.rating} onChange={handleChange} className="w-full border rounded px-3 py-2">
                            {[1, 2, 3, 4, 5].map((rate) => (
                                <option key={rate} value={rate}>{rate}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Concerns</label>
                        <div className="flex gap-4 flex-wrap">
                            {concernOptions.map((concern) => (
                                <label key={concern} className="flex items-center">
                                    <input
                                        type="checkbox"
                                        value={concern}
                                        checked={form.concerns.includes(concern)}
                                        onChange={handleConcernsChange}
                                        className="mr-2"
                                    />
                                    {concern}
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="pt-4">
                        <button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded">
                            Update Review
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}

const Input = ({ label, ...props }) => (
    <div>
        <label className="block text-sm font-medium mb-1">{label}</label>
        <input {...props} className="w-full border rounded px-3 py-2" />
    </div>
);

const Textarea = ({ label, ...props }) => (
    <div>
        <label className="block text-sm font-medium mb-1">{label}</label>
        <textarea {...props} className="w-full border rounded px-3 py-2" />
    </div>
);
