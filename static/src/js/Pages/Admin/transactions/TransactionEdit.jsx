import React from 'react';
import { useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function TransactionEdit({ transaction }) {
    const { data, setData, post, processing, errors } = useForm({
        status: transaction.status,
    });

    function handleSubmit(e) {
        e.preventDefault();
        post(`/admin/transactions/${transaction.id}/edit`, {
            onSuccess: () => {
                // after redirect your list page will re-fetch and show updated status
            }
        });
    }

    return (
        <AdminLayout title={`Edit Transaction #${transaction.id}`}>
            <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
                <h2 className="text-xl font-semibold mb-4">Update Status</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <label className="block">
                        <span className="text-sm font-medium">Status</span>
                        <select
                            name="status"
                            value={data.status}
                            onChange={e => setData('status', e.target.value)}
                            className="mt-1 block w-full border rounded"
                        >
                            <option value="pending">Pending</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                        {errors.status && <p className="text-red-500 text-sm">{errors.status}</p>}
                    </label>

                    <button
                        type="submit"
                        disabled={processing}
                        className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
                    >
                        {processing ? 'Saving...' : 'Save Changes'}
                    </button>
                </form>
            </div>
        </AdminLayout>
    );
}
