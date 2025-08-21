// resources/js/Pages/Admin/ProductVideoList.jsx
import React from 'react';
import { Link } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function ProductVideoList({ videos }) {
    return (
        <AdminLayout title="Product Videos">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Product Videos</h1>
                <Link href="/admin/product-videos/create/" className="bg-orange-500 text-white px-4 py-2">
                    + Add Video
                </Link>
            </div>
            <table className="min-w-full border">
                <thead>
                <tr className="bg-gray-100">
                    <th className="p-2 border">Product</th>
                    <th className="p-2 border">Video</th>
                    <th className="p-2 border">Alt Text</th>
                    <th className="p-2 border">Actions</th>
                </tr>
                </thead>
                <tbody>
                {videos.map((v) => (
                    <tr key={v.id}>
                        <td className="p-2 border">{v.product_title || "No product"}</td>
                        <td className="p-2 border">
                            {v.video && (
                                <video src={v.video} controls className="w-40" />
                            )}
                        </td>
                        <td className="p-2 border">{v.alt}</td>
                        <td className="p-2 border">
                            <Link
                                href={`/admin/product-videos/${v.id}/edit/`}
                                className="bg-green-500 text-white cursor-pointer px-3 py-1 mr-2"
                            >
                                Edit
                            </Link>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </AdminLayout>
    );
}
