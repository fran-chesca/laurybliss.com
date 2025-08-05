// resources/js/Pages/Admin/Transactions.jsx
import React, { useState, useEffect } from 'react';
import { router, Link } from '@inertiajs/react';
import { Search } from 'lucide-react';
import AdminLayout from "../../../Layouts/AdminLayout.jsx";

export default function Transactions({ transactions: initial, pagination, filters }) {
    const [transactions,   setTransactions]   = useState(initial);
    const [search,         setSearch]         = useState(filters.search  || "");
    const [sort,           setSort]           = useState(filters.sort    || "recent");
    const [statusFilter,   setStatusFilter]   = useState(filters.status  || "");
    const [editingStatus,  setEditingStatus]  = useState({});
    const [saving,         setSaving]         = useState({});

    useEffect(() => setTransactions(initial), [initial]);

    const applyFilters = () => {
        router.get("/admin/transactions", {
            search,
            sort,
            status: statusFilter || undefined,  // send undefined if empty
        });
    };

    const changePage = page =>
        router.get("/admin/transactions", {
            page,
            search,
            sort,
            status: statusFilter || undefined,
        });

    const handleDelete = id => {
        if (!confirm("Delete this transaction?")) return;
        router.delete(`/admin/transactions/${id}/delete/`, {
            onSuccess: () => setTransactions(ts => ts.filter(t => t.id !== id))
        });
    };

    const handleStatusSelect = (id, value) =>
        setEditingStatus(prev => ({ ...prev, [id]: value }));

    const handleSaveStatus = async id => {
        const newStatus = editingStatus[id];
        if (!newStatus || newStatus === transactions.find(t => t.id===id).status) return;

        setSaving(prev => ({ ...prev, [id]: true }));
        const form = new FormData();
        form.append("status", newStatus);

        const res = await fetch(`/admin/transactions/${id}/update-status/`, {
            method: "POST",
            headers: {
                'X-CSRFToken': document.querySelector('[name=csrfmiddlewaretoken]')?.value || ''
            },
            body: form,
        });

        if (res.ok) {
            // reload so backend filter picks up new status if applied
            router.reload({ preserveState: true });
        } else {
            alert("Failed to update status.");
            setSaving(prev => ({ ...prev, [id]: false }));
        }
    };

    return (
        <AdminLayout>
            <h1 className="text-3xl font-bold text-[#2f365f] mb-6">Transactions</h1>

            {/* Filters */}
            <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search by product or buyer…"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="p-2 pl-10 border rounded w-full"
                    />
                    <Search className="absolute top-2.5 left-2.5 w-5 h-5 text-gray-500" />
                </div>
                <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    className="p-2 border rounded"
                >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                </select>
                <select
                    value={sort}
                    onChange={e => setSort(e.target.value)}
                    className="p-2 border rounded"
                >
                    <option value="recent">Newest first</option>
                    <option value="oldest">Oldest first</option>
                </select>
                <button
                    onClick={applyFilters}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    Apply Filters
                </button>
            </div>

            {/* Table */}
            <div className="bg-white p-6 rounded-xl shadow overflow-auto">
                <table className="min-w-full text-sm divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                    <tr>
                        {["ID","Product","Buyer","Qty","Amount","Status","Payment","Date","Actions"]
                            .map(h => <th key={h} className="text-left px-4 py-2">{h}</th>)}
                    </tr>
                    </thead>
                    <tbody>
                    {transactions.length === 0 && (
                        <tr>
                            <td colSpan="9" className="text-center p-4 text-gray-500">
                                No transactions found.
                            </td>
                        </tr>
                    )}
                    {transactions.map(tx => (
                        <tr key={`${tx.id}-${tx.status}`} className="border-b hover:bg-gray-50">
                            <td className="px-4 py-2">#{tx.id}</td>
                            <td className="px-4 py-2">{tx.product_title}</td>
                            <td className="px-4 py-2">{tx.buyer_username}</td>
                            <td className="px-4 py-2">{tx.quantity}</td>
                            <td className="px-4 py-2 text-orange-500 font-bold">${tx.total_amount}</td>
                            <td className="px-4 py-2 flex items-center gap-2">
                                <select
                                    value={editingStatus[tx.id] ?? tx.status}
                                    onChange={e => handleStatusSelect(tx.id, e.target.value)}
                                    className="border rounded px-2 py-1"
                                >
                                    <option value="pending">Pending</option>
                                    <option value="shipped">Shipped</option>
                                    <option value="delivered">Delivered</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                                <button
                                    onClick={() => handleSaveStatus(tx.id)}
                                    disabled={saving[tx.id]}
                                    className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 text-xs"
                                >
                                    {saving[tx.id] ? "Saving…" : "Save"}
                                </button>
                            </td>
                            <td className="px-4 py-2 uppercase">{tx.payment_method}</td>
                            <td className="px-4 py-2 text-gray-500">{tx.created_at}</td>
                            <td className="px-4 py-2 space-x-2">
                                <Link href={`/admin/transactions/${tx.id}/`} className="text-blue-600">View</Link>
                                <button onClick={() => handleDelete(tx.id)} className="text-red-600">Delete</button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-center items-center gap-3 mt-6 text-sm text-gray-600">
                {pagination.has_prev && (
                    <button
                        onClick={() => changePage(pagination.page - 1)}
                        className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
                    >
                        Prev
                    </button>
                )}
                <span>Page {pagination.page} of {pagination.total_pages}</span>
                {pagination.has_next && (
                    <button
                        onClick={() => changePage(pagination.page + 1)}
                        className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
                    >
                        Next
                    </button>
                )}
            </div>
        </AdminLayout>
    );
}
