import AdminLayout from "../../Layouts/AdminLayout.jsx";
import React from 'react';

export default function Reports({ top_products, transaction_summary, total_revenue }) {
    return (
        <AdminLayout>
            <h1 className="text-3xl font-bold text-[#2f365f] mb-6">Reports Overview</h1>

            <div className="bg-white p-6 rounded-xl shadow mb-6">
                <h2 className="text-lg font-bold mb-2">Total Revenue</h2>
                <p className="text-2xl font-semibold text-orange-500">${total_revenue.toFixed(2)}</p>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="bg-white p-6 rounded-xl shadow">
                    <h2 className="text-lg font-bold mb-4">Top Selling Products</h2>
                    <ul className="space-y-2">
                        {top_products.map(p => (
                            <li key={p.id} className="flex justify-between text-sm">
                                <span>{p.title}</span>
                                <span className="font-bold text-orange-600">{p.units_sold || 0}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="bg-white p-6 rounded-xl shadow">
                    <h2 className="text-lg font-bold mb-4">Transaction Status Summary</h2>
                    <ul className="space-y-2">
                        {transaction_summary.map((ts, idx) => (
                            <li key={idx} className="flex justify-between text-sm">
                                <span className="capitalize">{ts.status}</span>
                                <span className="font-bold text-gray-700">{ts.count}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </AdminLayout>
    );
}