import React from 'react'

export function TopProductsTable({ data }) {
    return (
        <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">🏆 Top Products</h3>
            <div className="overflow-y-auto max-h-64">
                <ul className="space-y-2">
                    {data.map((product, idx) => (
                        <li key={idx} className="flex justify-between items-center py-2 border-b last:border-b-0">
                            <span className="text-gray-700 font-medium truncate">{product.title}</span>
                            <span className="text-orange-500 font-bold">{product.units_sold}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}