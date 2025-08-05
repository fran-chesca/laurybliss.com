import React from 'react'
import { Pie } from 'react-chartjs-2'
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
} from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

export function PieChart({ data }) {
    const chartData = {
        labels: data.map(item => item.role),
        datasets: [
            {
                label: 'User Roles',
                data: data.map(item => item.count),
                backgroundColor: ['#3b82f6', '#ef4444', '#10b981'],
                borderColor: '#ffffff',
                borderWidth: 2,
            },
        ],
    }

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'right',
                labels: {
                    color: '#374151',
                    font: {
                        size: 14,
                        weight: 'bold',
                    },
                },
            },
            tooltip: {
                backgroundColor: '#1f2937',
                titleColor: '#f9fafb',
                bodyColor: '#f9fafb',
            },
        },
    }

    return <Pie data={chartData} options={options} />
}

export function RecentOrders({ data }) {
    return (
        <div className="bg-white p-6 rounded-xl shadow mt-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">🧾 Recent Orders</h3>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead>
                    <tr className="bg-gray-100 text-gray-600 uppercase text-xs">
                        <th className="py-3 px-4">Order ID</th>
                        <th className="py-3 px-4">Product</th>
                        <th className="py-3 px-4">Buyer</th>
                        <th className="py-3 px-4">Quantity</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Date</th>
                    </tr>
                    </thead>
                    <tbody>
                    {data.map(order => (
                        <tr key={order.id} className="border-b hover:bg-gray-50">
                            <td className="py-3 px-4 font-semibold text-black">#{order.id}</td>
                            <td className="py-3 px-4">{order.product__title}</td>
                            <td className="py-3 px-4">{order.buyer__username}</td>
                            <td className="py-3 px-4">{order.quantity}</td>
                            <td className="py-3 px-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      order.status === 'delivered'
                          ? 'bg-green-100 text-green-700'
                          : order.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-700'
                              : order.status === 'cancelled'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-gray-100 text-gray-700'
                  }`}>
                    {order.status}
                  </span>
                            </td>
                            <td className="py-3 px-4">{new Date(order.created_at).toLocaleDateString()}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
