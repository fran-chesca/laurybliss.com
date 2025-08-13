import React from 'react';
import { useForm, usePage, router, Link } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout.jsx';

export default function UserEdit() {
    const {
        user: initialUser = {},
        submitUrl = '',
        deleteUrl = '',
        can_change_role = false,
        can_approve = false,
        can_delete = false,
        auth = {},
    } = usePage().props;
    const currentUser = auth.user || {};

    const { data, setData, post, processing, errors, reset } = useForm({
        username: initialUser.username || '',
        email: initialUser.email || '',
        role: initialUser.role || 'staff',
        is_approved: !!initialUser.is_approved,
    });

    const handleChange = (e) => {
        const { name, type, value, checked } = e.target;
        if (type === 'checkbox') {
            setData(name, checked);
        } else {
            setData(name, value);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log('Posting data to', submitUrl, '=>', data);
        post(submitUrl, {
            onError: (errs) => console.log('Inertia onError:', errs),
            onFinish: () => console.log('Finished; current errors:', errors),
        });
    };

    return (
        <AdminLayout>
            <div className="max-w-2xl mx-auto bg-white p-6 rounded shadow">
                <div className="flex items-center justify-between mb-6 gap-4">
                    <h1 className="text-2xl font-bold">Edit User — {initialUser.username}</h1>
                    <div className="text-sm text-gray-600">ID: {initialUser.id}</div>
                    <Link
                        href="/admin/users"
                        className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300"
                    >
                        Back to Users
                    </Link>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Username</label>
                        <input
                            name="username"
                            value={data.username}
                            onChange={handleChange}
                            className="w-full border rounded px-3 py-2"
                            required
                        />
                        {errors.username && (
                            <p className="text-red-600 text-sm mt-1">{errors.username}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Email</label>
                        <input
                            name="email"
                            type="email"
                            value={data.email}
                            onChange={handleChange}
                            className="w-full border rounded px-3 py-2"
                            required
                        />
                        {errors.email && (
                            <p className="text-red-600 text-sm mt-1">{errors.email}</p>
                        )}
                    </div>

                    {can_change_role && (
                        <div>
                            <label className="block text-sm font-medium mb-1">Role</label>
                            <select
                                name="role"
                                value={data.role}
                                onChange={handleChange}
                                className="w-full border rounded px-3 py-2"
                            >
                                <option value="staff">Staff</option>
                                <option value="admin">Admin (2nd-in-command)</option>
                            </select>
                            {errors.role && (
                                <p className="text-red-600 text-sm mt-1">{errors.role}</p>
                            )}
                        </div>
                    )}

                    {can_approve && (
                        <div className="flex items-center gap-3">
                            <label className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    name="is_approved"
                                    checked={data.is_approved}
                                    onChange={handleChange}
                                />
                                <span className="text-sm">Approved</span>
                            </label>
                        </div>
                    )}

                    {/* Non-field errors */}
                    {errors.non_field_errors && (
                        <div className="text-red-600 text-sm">{errors.non_field_errors}</div>
                    )}

                    <div className="flex items-center justify-between gap-4 pt-4">
                        <div className="flex gap-2">
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-60"
                            >
                                {processing ? 'Saving…' : 'Save Changes'}
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    // reset to original values
                                    setData({
                                        username: initialUser.username || '',
                                        email: initialUser.email || '',
                                        role: initialUser.role || 'staff',
                                        is_approved: !!initialUser.is_approved,
                                    });
                                }}
                                className="bg-gray-200 px-4 py-2 rounded"
                            >
                                Reset
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
