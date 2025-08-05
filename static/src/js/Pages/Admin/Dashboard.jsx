import AdminLayout from "../../Layouts/AdminLayout.jsx";
import React from 'react';
import { StatCard } from '../components/admin/StatCard.jsx'
import { LineChart } from '../components/admin/LineChart.jsx'
import { BarChart } from '../components/admin/BarChart.jsx'
import { PieChart } from '../components/admin/PieChart.jsx'
import { TopProductsTable } from '../components/admin/TopProductsTable.jsx'
import { RecentOrders } from '../components/admin/RecentOrders.jsx'

export default function Dashboard({
                                      total_products,
                                      total_users,
                                      total_orders,
                                      total_revenue,
                                      monthly_orders,
                                      top_products,
                                      stock_distribution,
                                      user_roles,
                                      recent_orders
                                  }) {
    return (
        <AdminLayout>
            <h1 className="text-3xl font-bold text-[#2f365f] mb-8">Admin Dashboard</h1>

            {/* Top Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard title="Products" value={total_products} icon="📦" color="text-orange-500" />
                <StatCard title="Users" value={total_users} icon="👥" color="text-gray-700" />
                <StatCard title="Orders" value={total_orders} icon="🛒" color="text-black" />
                <StatCard title="Revenue" value={`$${total_revenue}`} icon="💰" color="text-orange-600" />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow p-4">
                    <h2 className="text-lg font-semibold text-gray-700 mb-4">Monthly Orders</h2>
                    <LineChart data={monthly_orders} />
                </div>
                <div className="bg-white rounded-lg shadow p-4">
                    <h2 className="text-lg font-semibold text-gray-700 mb-4">Stock Distribution</h2>
                    <BarChart data={stock_distribution} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow p-4">
                    <h2 className="text-lg font-semibold text-gray-700 mb-4">User Roles</h2>
                    <PieChart data={user_roles} />
                </div>
                <div className="bg-white rounded-lg shadow p-4">
                    <h2 className="text-lg font-semibold text-gray-700 mb-4">Top Products</h2>
                    <TopProductsTable data={top_products} />
                </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-700 mb-4">Recent Orders</h2>
                <RecentOrders data={recent_orders} />
            </div>
        </AdminLayout>
    );
}