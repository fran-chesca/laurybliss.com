import React from 'react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';
import { router, Link } from '@inertiajs/react';

export default function TransactionDelete({ transaction }) {
    const handleDelete = () => {
        router.delete(`/admin/transactions/${transaction.id}/delete/`);
    };

    return (
        <AdminLayout>
            <h1 className="text-2xl font-bold text-red-600 mb-6">Delete Transaction #{transaction.id}</h1>

            <div className="bg-white p-6 rounded shadow">
                <p className="mb-4">Are you sure you want to delete this transaction for <strong>{transaction.product__title}</strong>?</p>

                <div className="flex gap-4">
                    <button
                        onClick={handleDelete}
                        className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                    >
                        Confirm Delete
                    </button>
                    <Link href="/admin/transactions/" className="text-gray-600 hover:underline">Cancel</Link>
                </div>
            </div>
        </AdminLayout>
    );
}
