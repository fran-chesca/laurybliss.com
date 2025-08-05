import React from 'react'
import AdminLayout from '../../Layouts/AdminLayout.jsx'
import { BarChart } from '../components/admin/BarChart.jsx'
import { LineChart } from '../components/admin/LineChart.jsx'
import { PieChart } from '../components/admin/PieChart.jsx'

export default function Analytics({
    revenue_per_product,
    orders_per_user,
    daily_transactions,
    user
}) {
    return (
        <AdminLayout user={user}>
            <h1 className="text-3xl font-bold mb-6">Analytics</h1>

            <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="bg-white p-4 rounded shadow">
                    <h3 className="font-bold mb-2">Revenue by Product</h3>
                    <BarChart data={revenue_per_product.map(p => ({
                        title: p.title,
                        stock_quantity: p.total_revenue
                    }))} />
                </div>

                <div className="bg-white p-4 rounded shadow">
                    <h3 className="font-bold mb-2">Orders per User</h3>
                    <PieChart data={orders_per_user.map(user => ({
                        role: user.username,
                        count: user.order_count
                    }))} />
                </div>
            </div>

            <div className="bg-white p-4 rounded shadow">
                <h3 className="font-bold mb-2">Daily Transactions</h3>
                <LineChart data={daily_transactions.map(item => ({
                    month: new Date(item.day).toLocaleDateString(),
                    order_count: item.order_count
                }))} />
            </div>
        </AdminLayout>
    )
}
