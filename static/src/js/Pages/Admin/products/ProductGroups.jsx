import React from 'react';
import { Link } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function ProductGroups({ groups }) {
    if (!Array.isArray(groups)) groups = [];

    return (
        <AdminLayout>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-[#2f365f]">Product Groups</h1>
                <Link
                    href="/admin/product-groups/create/"
                    className="bg-orange-600 text-white px-4 py-2 rounded"
                >
                    Add Product Group
                </Link>
            </div>

            <div className="grid gap-4">
                {groups.map(group => (
                    <div key={group.id} className="bg-white p-4 rounded shadow">
                        <h2 className="text-xl font-bold">{group.title}</h2>
                        <p className="text-gray-700">{group.description}</p>
                        {group.category_name && (
                            <p className="text-sm text-gray-500">
                                Category: {group.category_name}
                            </p>
                        )}
                        <div className="flex gap-4 mt-2">
                            <Link
                                href={`/admin/product-groups/${group.id}/edit`}
                                className="text-blue-600"
                            >
                                Edit
                            </Link>
                            <Link
                                href={`/admin/product-groups/${group.id}/detail`}
                                className="text-green-600"
                            >
                                Details
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </AdminLayout>
    );
}
