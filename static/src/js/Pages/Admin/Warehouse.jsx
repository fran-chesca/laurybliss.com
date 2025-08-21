import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from "../../Layouts/AdminLayout.jsx";
import { Search } from 'lucide-react';

export default function Warehouse({ stock_items, pagination = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || "");
    const [quantity, setQuantity] = useState(filters.quantity || "");

    const applyFilters = () => {
        router.get("/admin/warehouse", {
            search,
            quantity,
        });
    };

    const changePage = (page) => {
        router.get("/admin/warehouse", {
            page,
            search,
            quantity,
        });
    };

    return (
        <AdminLayout>
            <h1 className="text-3xl font-bold text-[#2f365f] mb-6">Warehouse Stock</h1>
            <div className="flex gap-4 mb-4">
                <div className="relative w-full max-w-sm">
                    <input
                        type="text"
                        placeholder="Search by product..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full p-2 pl-10 border rounded"
                    />
                    <Search
                        className="absolute top-2.5 left-3 w-5 h-5 text-gray-400 cursor-pointer"
                        onClick={applyFilters}
                    />
                </div>

                <input
                    type="number"
                    placeholder="Filter by quantity"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="p-2 border rounded"
                />

                <button
                    onClick={applyFilters}
                    className="bg-green-500 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    Apply Filters
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 overflow-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                    <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Stock Quantity</th>
                    </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                    {stock_items.length === 0 && (
                        <tr>
                            <td colSpan="3" className="text-center text-gray-500 py-4">No items found.</td>
                        </tr>
                    )}
                    {stock_items.map(item => (
                        <tr key={item.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-700">{item.id}</td>
                            <td className="px-4 py-3 text-sm text-gray-700 truncate">{item.title}</td>
                            <td className="px-4 py-3 text-sm font-bold text-orange-500">{item.stock_quantity}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            <div className="flex justify-center items-center gap-3 mt-6 text-sm text-gray-600">
                {pagination.has_prev && (
                    <button onClick={() => changePage(pagination.page - 1)} className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300">
                        Prev
                    </button>
                )}
                <span>Page {pagination.page} of {pagination.total_pages}</span>
                {pagination.has_next && (
                    <button onClick={() => changePage(pagination.page + 1)} className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300">
                        Next
                    </button>
                )}
            </div>
        </AdminLayout>
    );
}
