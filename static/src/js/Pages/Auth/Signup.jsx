// resources/js/Pages/Auth/Signup.jsx
import React, { useState } from 'react';
import { router } from '@inertiajs/react';

export default function Signup() {
    const [form, setForm] = useState({
        username: '',
        email: '',
        password1: '',
        password2: '',
        address: '',
    });

    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        router.post('/accounts/signup/', form, {
            onError: (errors) => setErrors(errors),
        });
    };

    return (
        <div className="max-w-md mx-auto p-4 bg-white rounded shadow">
            <h2 className="text-2xl font-bold mb-4">Signup</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <input name="username" value={form.username} onChange={handleChange} placeholder="Username" className="w-full border p-2" />
                {errors.username && <div className="text-red-500 text-sm">{errors.username}</div>}

                <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" className="w-full border p-2" />
                {errors.email && <div className="text-red-500 text-sm">{errors.email}</div>}

                <input name="password1" type="password" value={form.password1} onChange={handleChange} placeholder="Password" className="w-full border p-2" />
                {errors.password1 && <div className="text-red-500 text-sm">{errors.password1}</div>}

                <input name="password2" type="password" value={form.password2} onChange={handleChange} placeholder="Confirm Password" className="w-full border p-2" />
                {errors.password2 && <div className="text-red-500 text-sm">{errors.password2}</div>}

                <textarea name="address" value={form.address} onChange={handleChange} placeholder="Address" className="w-full border p-2" />
                {errors.address && <div className="text-red-500 text-sm">{errors.address}</div>}

                <button type="submit" className="w-full bg-blue-500 text-white py-2 rounded">Sign Up</button>
            </form>
        </div>
    );
}
