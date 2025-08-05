import React, { useState } from 'react';
import { router, Link } from '@inertiajs/react';
import { Search } from 'lucide-react';
import AdminLayout from "../../../Layouts/AdminLayout.jsx";

export default function Transactions({ transactions, pagination = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || "");
    const [sort, setSort] = useState(filters.sort || "recent");

    const applyFilters = () => {
        router.get("/admin/transactions", {
            search,
            sort,
        });
    };

    const changePage = (page) => {
        router.get("/admin/transactions", {
            page,
            search,
            sort,
        });
    };

    const handleDelete = (id) => {
        if (confirm("Are you sure you want to delete this transaction?")) {
            router.delete(`/admin/transactions/${id}/delete/`);
        }
    };

    return (
        <AdminLayout>
            <h1 className="text-3xl font-bold text-[#2f365f] mb-6">Transactions</h1>

            <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search by product or buyer..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="p-2 pl-10 border rounded w-full"
                    />
                    <Search className="absolute top-2.5 left-2.5 w-5 h-5 text-gray-500" />
                </div>

                <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="p-2 border rounded"
                >
                    <option value="recent">Newest First</option>
                    <option value="oldest">Oldest First</option>
                </select>

                <button
                    onClick={applyFilters}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    Apply Filters
                </button>
            </div>

            <div className="bg-white p-6 rounded-xl shadow overflow-auto">
                <table className="min-w-full text-sm divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                    <tr>
                        <th className="text-left px-4 py-2">ID</th>
                        <th className="text-left px-4 py-2">Product</th>
                        <th className="text-left px-4 py-2">Buyer</th>
                        <th className="text-left px-4 py-2">Qty</th>
                        <th className="text-left px-4 py-2">Amount</th>
                        <th className="text-left px-4 py-2">Status</th>
                        <th className="text-left px-4 py-2">Payment</th>
                        <th className="text-left px-4 py-2">Date</th>
                        <th className="text-left px-4 py-2">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {transactions.length === 0 && (
                        <tr>
                            <td colSpan="9" className="text-center p-4 text-gray-500">No transactions found.</td>
                        </tr>
                    )}
                    {transactions.map(tx => (
                        <tr key={tx.id} className="border-b hover:bg-gray-50">
                            <td className="px-4 py-2">#{tx.id}</td>
                            <td className="px-4 py-2">{tx.product__title}</td>
                            <td className="px-4 py-2">{tx.buyer__username || 'Guest'}</td>
                            <td className="px-4 py-2">{tx.quantity}</td>
                            <td className="px-4 py-2 text-orange-500 font-bold">${tx.total_amount}</td>
                            <td className="px-4 py-2 capitalize">{tx.status}</td>
                            <td className="px-4 py-2 uppercase">{tx.payment_method}</td>
                            <td className="px-4 py-2 text-gray-500">{tx.created_at}</td>
                            <td className="px-4 py-2 space-x-2">
                                <Link href={`/admin/transactions/${tx.id}/`} className="text-blue-600 hover:underline">View</Link>
                                <Link href={`/admin/transactions/${tx.id}/edit/`} className="text-yellow-600 hover:underline">Edit</Link>
                                <button onClick={() => handleDelete(tx.id)} className="text-red-600 hover:underline">Delete</button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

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
