import AdminLayout from "../../Layouts/AdminLayout.jsx";
import React from 'react';

export default function Customers({ customers }) {
    return (
        <AdminLayout>
            <h1 className="text-3xl font-bold text-[#2f365f] mb-6">Customers</h1>
            <div className="bg-white rounded-xl shadow-md p-6 overflow-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                    <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Username</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Approved</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                    </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                    {customers.map(cust => (
                        <tr key={cust.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-700">{cust.id}</td>
                            <td className="px-4 py-3 text-sm text-gray-700 truncate">{cust.username}</td>
                            <td className="px-4 py-3 text-sm text-gray-700 truncate">{cust.email}</td>
                            <td className="px-4 py-3 text-sm text-gray-700 capitalize">{cust.role}</td>
                            <td className="px-4 py-3 text-sm">
                                {cust.is_approved ? (
                                    <span className="text-green-600 font-semibold">Yes</span>
                                ) : (
                                    <span className="text-red-600 font-semibold">No</span>
                                )}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-700">{cust.date_joined}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    )}