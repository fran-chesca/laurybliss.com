import React from 'react'
import AdminLayout from "../../Layouts/AdminLayout.jsx";
import { StatCard } from '../components/admin/StatCard.jsx'
import { LineChart } from '../components/admin/LineChart.jsx'
import { TopProductsTable } from '../components/admin/TopProductsTable.jsx'

export default function Sales({ monthly_sales, top_selling, total_orders, total_revenue, user }) {
    return (
        <AdminLayout user={user}>
            <h1 className="text-3xl font-bold mb-6">Sales Overview</h1>

            <div className="grid grid-cols-2 gap-4 mb-6">
                <StatCard title="Total Orders" value={total_orders} />
                <StatCard title="Revenue" value={`$${total_revenue}`} />
            </div>

            <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="bg-white p-4 rounded shadow">
                    <h3 className="font-bold mb-2">Monthly Sales</h3>
                    <LineChart data={monthly_sales} />
                </div>
                <TopProductsTable data={top_selling} />
            </div>
        </AdminLayout>
    )
}
