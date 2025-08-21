import React, {useEffect, useState} from 'react';
import { usePage, Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout.jsx';



export default function UsersList() {
    const { props } = usePage();
    const { users: initialUsers = [], pagination = {}, filters = {}, auth = {} } = props;
    const currentUser = auth?.user || {};

    // Manage local users state for instant UI update
    const [users, setUsers] = useState(initialUsers);

    // Search state
    const [search, setSearch] = useState(filters.search || '');

    // --- Modal states ---
    const [errorMessage, setErrorMessage] = useState('');
    const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);

    const [confirmMessage, setConfirmMessage] = useState('');
    const [onConfirmAction, setOnConfirmAction] = useState(null);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

    const openErrorModal = (message) => {
        setErrorMessage(message);
        setIsErrorModalOpen(true);
    };

    const closeErrorModal = () => {
        setIsErrorModalOpen(false);
        setErrorMessage('');
    };

    const openConfirmModal = (message, onConfirm) => {
        setConfirmMessage(message);
        setOnConfirmAction(() => onConfirm);
        setIsConfirmModalOpen(true);
    };

    const handleConfirmYes = () => {
        if (onConfirmAction) onConfirmAction();
        setIsConfirmModalOpen(false);
        setConfirmMessage('');
        setOnConfirmAction(null);
    };

    const handleConfirmNo = () => {
        setIsConfirmModalOpen(false);
        setConfirmMessage('');
        setOnConfirmAction(null);
    };

    // Handle search submit
    const handleSearch = (e) => {
        e.preventDefault();
        router.get('/admin/user/', { search, page: 1 }, { preserveState: true, replace: true });
    };

    // Pagination navigation
    const goToPage = (page) => {
        router.get('/admin/user/', { ...filters, search, page }, { preserveState: true, replace: true });
    };

    const form = useForm();

    // Delete user (optional: reload page after delete)
    const deleteUser = (user) => {
        openConfirmModal(
            `Permanently delete ${user.username}? This cannot be undone.`,
            () => {
                form.post(`/admin/user/${user.id}/delete/`, { _method: 'delete' }, {
                    onSuccess: () => router.reload(),
                    onError: (errs) => openErrorModal(errs.non_field_errors?.[0] || 'Delete failed')
                });
            }
        );
    };

    useEffect(() => {
        setUsers(initialUsers);
    }, [initialUsers]);

    return (
        <AdminLayout>
            <div className="max-w-6xl mx-auto bg-white p-6 rounded shadow">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold">Users — Admins & Staff</h1>
                    {currentUser.is_superuser && (
                        <Link
                            href="/admin/user/create"
                            className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-300"
                        >
                            Create Admin/Staff
                        </Link>
                    )}
                </div>

                {/* Search */}
                <form onSubmit={handleSearch} className="mb-4">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Search by username or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="flex-1 border px-3 py-2 rounded"
                        />
                        <button type="submit" className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-300 cursor-pointer">
                            Search
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setSearch('');
                                router.get('/admin/user', { page: 1 }, { preserveState: true, replace: true });
                            }}
                            className="bg-gray-200 px-3 cursor-pointer py-2 rounded"
                        >
                            Clear
                        </button>
                    </div>
                </form>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full table-auto">
                        <thead>
                        <tr className="text-left bg-gray-100">
                            <th className="px-4 py-2">Username</th>
                            <th className="px-4 py-2">Email</th>
                            <th className="px-4 py-2">Role</th>
                            <th className="px-4 py-2">Status</th>
                            <th className="px-4 py-2">Joined</th>
                            {currentUser.is_superuser && <th className="px-4 py-2">Actions</th>}
                        </tr>
                        </thead>
                        <tbody>
                        {users.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={currentUser.is_superuser ? 6 : 5}
                                    className="px-4 py-6 text-center text-gray-500"
                                >
                                    No users found.
                                </td>
                            </tr>
                        ) : (
                            users.map((u) => (
                                <tr key={u.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 border-b">
                                        <div className="font-medium">{u.username}</div>
                                        <div className="text-sm text-gray-500">ID: {u.id}</div>
                                    </td>
                                    <td className="px-4 py-3 border-b">{u.email}</td>
                                    <td className="px-4 py-3 border-b">
                                            <span className="inline-block px-2 py-1 rounded text-sm bg-gray-100">
                                                {u.is_superuser ? 'Superuser' : (u.role || '—')}
                                            </span>
                                    </td>
                                    <td className="px-4 py-3 border-b">
                                        {u.is_approved ? (
                                            <span className="text-green-600 font-medium">Approved</span>
                                        ) : (
                                            <span className="text-yellow-600 font-medium">Pending</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 border-b">
                                        {u.date_joined ? new Date(u.date_joined).toLocaleString() : '-'}
                                    </td>
                                    {currentUser.is_superuser && (
                                        <td className="px-4 py-3 border-b">
                                            {u.id !== currentUser.id && (
                                                <div className="flex gap-2">
                                                    <Link
                                                        href={`/admin/user/${u.id}/edit`}
                                                        className="text-sm bg-blue-100 px-3 py-1 rounded hover:bg-blue-200"
                                                    >
                                                        Edit
                                                    </Link>
                                                    <button
                                                        onClick={() => deleteUser(u)}
                                                        className="text-sm bg-red-100 px-3 py-1 rounded hover:bg-red-200"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}
                        </tbody>
                    </table>
                </div>

                {/* Error Modal */}
                {isErrorModalOpen && (
                    <div className="fixed inset-0 bg-black/25 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full">
                            <h2 className="text-lg font-semibold mb-4">Error</h2>
                            <p className="text-gray-700 mb-6">{errorMessage}</p>
                            <div className="flex justify-end">
                                <button
                                    onClick={closeErrorModal}
                                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                                >
                                    OK
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Confirm Modal */}
                {isConfirmModalOpen && (
                    <div className="fixed inset-0 bg-black/25 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full">
                            <h2 className="text-lg font-semibold mb-4">Confirm Action</h2>
                            <p className="text-gray-700 mb-6">{confirmMessage}</p>
                            <div className="flex justify-end gap-2">
                                <button
                                    onClick={handleConfirmNo}
                                    className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleConfirmYes}
                                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                                >
                                    Yes
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Pagination */}
                <div className="mt-6 flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                        Page {pagination.page || 1} of {pagination.total_pages || 1}
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => goToPage(Math.max(1, (pagination.page || 1) - 1))}
                            disabled={(pagination.page || 1) <= 1}
                            className="px-3 py-1 border rounded disabled:opacity-50"
                        >
                            Prev
                        </button>
                        <button
                            onClick={() => goToPage(Math.min(pagination.total_pages || 1, (pagination.page || 1) + 1))}
                            disabled={(pagination.page || 1) >= (pagination.total_pages || 1)}
                            className="px-3 py-1 border rounded disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
