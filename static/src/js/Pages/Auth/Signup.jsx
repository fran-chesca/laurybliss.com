// static/src/js/Pages/Auth/Signup.jsx

import React from 'react';
import { useForm, Link } from '@inertiajs/react';

export default function Signup({ errors: serverErrors = {} }) {
    // Initialize form state, including the new 'role' field
    const { data, setData, post, processing, errors: inertiaErrors } = useForm({
        username: '',
        email: '',
        password1: '',
        password2: '',
        role: 'viewer',  // default selection
    });

    // Merge server‑side errors with Inertia validation errors
    const errors = { ...serverErrors, ...inertiaErrors };

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/accounts/signup/');
    };

    return (
        <div className="max-w-md mx-auto mt-16 p-6 border rounded shadow">
            <h1 className="text-2xl font-bold mb-6 text-center">Sign Up</h1>
            <form onSubmit={handleSubmit} noValidate>
                {/* Username */}
                <div className="mb-4">
                    <input
                        type="text"
                        name="username"
                        placeholder="Username"
                        value={data.username}
                        onChange={(e) => setData('username', e.target.value)}
                        className="w-full p-2 border rounded"
                    />
                    {errors.username && Array.isArray(errors.username) && (
                        <div className="mt-1">
                            {errors.username.map((err, i) => (
                                <p key={i} className="text-red-600 text-sm">{err.message}</p>
                            ))}
                        </div>
                    )}
                </div>

                {/* Email */}
                <div className="mb-4">
                    <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        className="w-full p-2 border rounded"
                    />
                    {errors.email && Array.isArray(errors.email) && (
                        <div className="mt-1">
                            {errors.email.map((err, i) => (
                                <p key={i} className="text-red-600 text-sm">{err.message}</p>
                            ))}
                        </div>
                    )}
                </div>

                {/* Password */}
                <div className="mb-4">
                    <input
                        type="password"
                        name="password1"
                        placeholder="Password"
                        value={data.password1}
                        onChange={(e) => setData('password1', e.target.value)}
                        className="w-full p-2 border rounded"
                    />
                    {errors.password1 && Array.isArray(errors.password1) && (
                        <div className="mt-1">
                            {errors.password1.map((err, i) => (
                                <p key={i} className="text-red-600 text-sm">{err.message}</p>
                            ))}
                        </div>
                    )}
                </div>

                {/* Confirm Password */}
                <div className="mb-4">
                    <input
                        type="password"
                        name="password2"
                        placeholder="Confirm Password"
                        value={data.password2}
                        onChange={(e) => setData('password2', e.target.value)}
                        className="w-full p-2 border rounded"
                    />
                    {errors.password2 && Array.isArray(errors.password2) && (
                        <div className="mt-1">
                            {errors.password2.map((err, i) => (
                                <p key={i} className="text-red-600 text-sm">{err.message}</p>
                            ))}
                        </div>
                    )}
                </div>

                {/* Role Selector */}
                <div className="mb-6">
                    <label className="block mb-2 font-medium">Role</label>
                    <select
                        name="role"
                        value={data.role}
                        onChange={(e) => setData('role', e.target.value)}
                        className="w-full p-2 border rounded"
                    >
                        <option value="author">Author</option>
                        <option value="viewer">Viewer</option>
                    </select>
                    {errors.role && Array.isArray(errors.role) && (
                        <div className="mt-1">
                            {errors.role.map((err, i) => (
                                <p key={i} className="text-red-600 text-sm">{err.message}</p>
                            ))}
                        </div>
                    )}
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={processing}
                    className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                >
                    {processing ? 'Signing up…' : 'Sign Up'}
                </button>
            </form>

            {/* Link to Login */}
            <p className="mt-6 text-center text-sm">
                Already have an account?{' '}
                <a href="/accounts/login/" className="text-blue-600 hover:underline">
                    Log in
                </a>
            </p>
        </div>
    );
}
