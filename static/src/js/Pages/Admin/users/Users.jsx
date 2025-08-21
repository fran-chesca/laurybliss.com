import React from 'react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';
import { Link, router } from '@inertiajs/react';

export default function Users({ users, pagination, filters }) {
    const handleSearch = (e) => {
        e.preventDefault();
        const search = e.target.search.value;
        router.get('/admin/users', { ...filters, search }, { preserveState: true });
    };

    const handleFilter = (e) => {
        router.get('/admin/users', { ...filters, status: e.target.value }, { preserveState: true });
    };

    const changePage = (page) => {
        router.get('/admin/users', { ...filters, page }, { preserveState: true });
    };

    return (
        <AdminLayout title="Users">
            <div className="p-6 bg-white rounded shadow">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-[#2f365f]">Users</h1>
                    <Link href="/admin/users/create" className="bg-orange-500 text-white px-4 cursor-pointer py-2 rounded hover:bg-orange-600">
                        + Add User
                    </Link>
                </div>
                <form onSubmit={handleSearch} className="flex items-center space-x-2 mb-4">
                    <input
                        type="text"
                        name="search"
                        defaultValue={filters.search}
                        placeholder="Search users..."
                        className="border px-3 py-1 rounded"
                    />
                    <button type="submit" className="bg-green-500 hover:cursor-pointer text-white px-3 py-1 rounded">
                        Search
                    </button>
                    <select onChange={handleFilter} value={filters.status} className="border px-3 py-1 rounded">
                        <option value="">All</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </form>
            </div>



            {/* Search + Filter */}

            {/* add user */}



            {/* User Table */}
            <table className="w-full border">
                <thead className="bg-gray-100">
                <tr>
                    <th className="border p-2">#</th>
                    <th className="border p-2">Profile</th>
                    <th className="border p-2">Username</th>
                    <th className="border p-2">Email</th>
                    <th className="border p-2">Full Name</th>
                    <th className="border p-2">Status</th>
                    <th className="border p-2">Action</th>
                </tr>
                </thead>
                <tbody>
                {users.map((u) => (
                    <tr key={u.id}>
                        <td className="border p-2">{u.id}</td>
                        <td className="border p-2">
                            {u.profile_picture ? (
                                <img
                                    src={u.profile_picture}
                                    alt="Profile"
                                    className="w-10 h-10 rounded-full object-cover"
                                />
                            ) : (
                                <div className="w-10 h-10 bg-gray-200 rounded-full" />
                            )}
                        </td>
                        <td className="border p-2">{u.username}</td>
                        <td className="border p-2">{u.email}</td>
                        <td className="border p-2">{u.full_name || '-'}</td>
                        <td className="border p-2">{u.is_active ? 'Active' : 'Inactive'}</td>
                        <td className="border p-2">
                            <Link
                                href={`/admin/users/${u.id}`}
                                className="bg-green-500 text-white px-2 py-1 rounded"
                            >
                                View
                            </Link>
                            <Link
                                href={`/admin/users/${u.id}/edit`}
                                className="bg-orange-500 text-white px-2 py-1 rounded ml-2"
                            >
                                Edit
                            </Link>

                        </td>
                    </tr>
                ))}
                </tbody>
            </table>

            {/* Pagination */}
            <div className="flex justify-between items-center mt-4">
                <button
                    onClick={() => changePage(pagination.current_page - 1)}
                    disabled={!pagination.has_previous}
                    className="px-3 py-1 border rounded hover:cursor-pointer disabled:opacity-50"
                >
                    Previous
                </button>
                <span>Page {pagination.current_page} of {pagination.num_pages}</span>
                <button
                    onClick={() => changePage(pagination.current_page + 1)}
                    disabled={!pagination.has_next}
                    className="px-3 py-1 border rounded hover:cursor-pointer disabled:opacity-50"
                >
                    Next
                </button>
            </div>
        </AdminLayout>
    );
}
