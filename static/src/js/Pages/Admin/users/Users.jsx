import React, { useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';
import { Link, router, usePage } from '@inertiajs/react';

export default function Users({ users, pagination, filters, auth }) {
    const [selected, setSelected] = useState([]);
    const { props } = usePage();
    const isSuper = props?.auth?.user?.is_superuser || auth?.user?.is_superuser;
    const canDelete = isSuper || (auth?.permissions?.can_delete) || (props?.auth?.permissions?.can_delete);
    const [modal, setModal] = useState({ open: false, title: '', message: '', onConfirm: null });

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

    const toggleSelectAll = (e) => {
        if (e.target.checked) {
            setSelected(users.map(u => u.id));
        } else {
            setSelected([]);
        }
    };

    const toggleSelect = (id) => {
        setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    const openModal = (title, message, onConfirm) => setModal({ open: true, title, message, onConfirm });
    const closeModal = () => setModal({ open: false, title: '', message: '', onConfirm: null });

    const handleDeleteSelected = () => {
        if (!selected.length) {
            alert('Sélectionnez au moins un utilisateur.');
            return;
        }
        openModal('Confirm bulk deactivation', 'Deactivate selected users? You can restore later.', () => {
            router.post('/admin/users/bulk-deactivate/', { ids: selected }, { preserveScroll: true });
            closeModal();
        });
    };

    const handleHardDeleteSelected = () => {
        if (!selected.length) { alert('Sélectionnez au moins un utilisateur.'); return; }
        openModal('Confirm bulk deletion', 'This will permanently delete selected users (irreversible). Continue?', () => {
            router.post('/admin/users/bulk-delete/', { ids: selected }, { preserveScroll: true });
            closeModal();
        });
    };

    const handleDeactivateOne = (id) => {
        openModal('Confirm deactivation', 'Deactivate this user? You can restore later.', () => {
            router.post(`/admin/users/${id}/deactivate/`, {}, { preserveScroll: true });
            closeModal();
        });
    };

    const handleRestoreOne = (id) => {
        router.post(`/admin/users/${id}/restore/`, {}, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Users">
            <ConfirmModal open={modal.open} title={modal.title} message={modal.message} onCancel={() => setModal({open:false})} onConfirm={modal.onConfirm || (()=>setModal({open:false}))} />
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
                    {canDelete && (
                        <>
                            <button type="button" onClick={handleDeleteSelected} className="ml-2 bg-red-600 text-white px-3 py-1 rounded">
                                Deactivate Selected
                            </button>
                            <button type="button" onClick={() => {
                                if (!selected.length) { alert('Sélectionnez au moins un utilisateur.'); return; }
                                router.post('/admin/users/bulk-restore/', { ids: selected }, { preserveScroll: true });
                            }} className="ml-2 bg-blue-600 text-white px-3 py-1 rounded">
                                Restore Selected
                            </button>
                            {isSuper && (
                                <button type="button" onClick={handleHardDeleteSelected} className="ml-2 bg-black text-white px-3 py-1 rounded">
                                    Delete Selected
                                </button>
                            )}
                        </>
                    )}
                </form>
            </div>



            {/* Search + Filter */}

            {/* add user */}



            {/* User Table */}
            <table className="w-full border">
                <thead className="bg-gray-100">
                <tr>
                    {canDelete && (
                        <th className="border p-2">
                            <input type="checkbox" onChange={toggleSelectAll} checked={selected.length === users.length && users.length > 0} />
                        </th>
                    )}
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
                        {canDelete && (
                            <td className="border p-2 text-center">
                                <input type="checkbox" checked={selected.includes(u.id)} onChange={() => toggleSelect(u.id)} />
                            </td>
                        )}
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
                            {canDelete && (
                                u.is_active ? (
                                    <button
                                        onClick={() => handleDeactivateOne(u.id)}
                                        className="bg-red-600 text-white px-2 py-1 rounded ml-2"
                                        type="button"
                                    >
                                        Deactivate
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => handleRestoreOne(u.id)}
                                        className="bg-blue-600 text-white px-2 py-1 rounded ml-2"
                                        type="button"
                                    >
                                        Restore
                                    </button>
                                )
                            )}
                            {isSuper && (
                                <button
                                    onClick={() => openModal('Confirm deletion', 'This will permanently delete this user. Continue?', () => { router.post(`/admin/users/${u.id}/delete/`, {}, { preserveScroll: true }); closeModal(); })}
                                    className="bg-black text-white px-2 py-1 rounded ml-2"
                                    type="button"
                                >
                                    Delete
                                </button>
                            )}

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

// Simple modal
function ConfirmModal({ open, title, message, onCancel, onConfirm }) {
    if (!open) return null;
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
            <div className="bg-white rounded shadow-lg w-full max-w-md p-6">
                <h3 className="text-lg font-semibold mb-2">{title}</h3>
                <p className="text-sm text-gray-600 mb-4">{message}</p>
                <div className="flex justify-end gap-2">
                    <button onClick={onCancel} className="px-3 py-1 rounded border">Cancel</button>
                    <button onClick={onConfirm} className="px-3 py-1 rounded bg-red-600 text-white">Confirm</button>
                </div>
            </div>
        </div>
    );
}
