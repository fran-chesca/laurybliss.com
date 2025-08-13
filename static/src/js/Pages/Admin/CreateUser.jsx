import React from 'react';
import { usePage, Link, router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout.jsx';

export default function CreateUser() {
    const { errors } = usePage().props;
    const [formData, setFormData] = React.useState({
        username: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: 'staff',
        is_superuser: false,
        is_approved: true
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };


    // helper to read cookie (if you don't use meta tag)
    const getCookie = (name) => {
        const match = document.cookie.match(new RegExp('(^|;)\\s*' + name + '\\s*=\\s*([^;]+)'));
        return match ? decodeURIComponent(match[2]) : null;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const submitData = {
            ...formData,
            // send as strings that Django will parse
            is_superuser: formData.is_superuser ? 'true' : 'false',
            is_approved: formData.is_approved ? 'true' : 'false',
        };

        const params = new URLSearchParams();
        Object.entries(submitData).forEach(([k, v]) => params.append(k, v));

        const csrf = document.querySelector('meta[name="csrf-token"]')?.content || getCookie('csrftoken');

        router.post('/admin/users/create/', params, {
            headers: { 'X-CSRFToken': csrf }
        });
    };



    return (
        <AdminLayout>
            <div className="max-w-3xl mx-auto bg-white p-6 rounded shadow">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold">Create New Admin/Staff</h1>
                    <Link
                        href="/admin/users"
                        className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300"
                    >
                        Back to Users
                    </Link>
                </div>

                {errors.general && (
                    <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
                        {errors.general}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="space-y-6">
                        {/* Username */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Username *
                            </label>
                            <input
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                className={`w-full px-3 py-2 border rounded ${
                                    errors.username ? 'border-red-500' : 'border-gray-300'
                                }`}
                                autoFocus
                            />
                            {errors.username && (
                                <p className="mt-1 text-sm text-red-600">{errors.username}</p>
                            )}
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email *
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className={`w-full px-3 py-2 border rounded ${
                                    errors.email ? 'border-red-500' : 'border-gray-300'
                                }`}
                            />
                            {errors.email && (
                                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                            )}
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Password *
                            </label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className={`w-full px-3 py-2 border rounded ${
                                    errors.password ? 'border-red-500' : 'border-gray-300'
                                }`}
                            />
                            {errors.password && (
                                <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Confirm Password *
                            </label>
                            <input
                                type="password"
                                name="password_confirmation"
                                value={formData.password_confirmation}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded"
                            />
                        </div>

                        {/* Role */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Role
                            </label>
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded"
                            >
                                <option value="admin">Admin</option>
                                <option value="staff">Staff</option>
                            </select>
                        </div>

                        {/* Permissions */}
                        <div className="space-y-3">

                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    name="is_approved"
                                    checked={formData.is_approved}
                                    onChange={handleChange}
                                    className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                                />
                                <label className="ml-2 block text-sm text-gray-900">
                                    Approved Immediately (Can login now)
                                </label>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-4">
                            <button
                                type="submit"
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                            >
                                Create User
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}