// resources/js/Pages/Admin/transactions/TransactionDetail.jsx
import React from 'react';
import { Head,Link } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function TransactionDetail({ transaction }) {
    return (
        <AdminLayout>
            <Head title={`Transaction #${transaction.id}`} />

            <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow">
                <h1 className="text-2xl font-bold text-[#2f365f] mb-4">
                    Transaction #{transaction.id}
                </h1>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <p><strong>Product:</strong> {transaction.product_title}</p>
                        <p><strong>Buyer:</strong> {transaction.buyer_username}</p>
                        <p><strong>Quantity:</strong> {transaction.quantity}</p>
                        <p><strong>Total:</strong> ${transaction.total_amount}</p>
                        <p><strong>Status:</strong> {transaction.status}</p>
                        <p><strong>Payment:</strong> {transaction.payment_method}</p>
                        <p><strong>Created At:</strong> {transaction.created_at}</p>
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold mb-2">Shipping Info</h2>
                        <p><strong>Name:</strong> {transaction.shipping.first_name} {transaction.shipping.last_name}</p>
                        <p><strong>Email:</strong> {transaction.shipping.email}</p>
                        <p><strong>Phone:</strong> {transaction.shipping.phone}</p>
                        <p><strong>Address:</strong> {transaction.shipping.address}</p>
                        <p>
                            <strong>Location:</strong> {transaction.shipping.city}, {transaction.shipping.state} {transaction.shipping.zip_code}, {transaction.shipping.country}
                        </p>
                    </div>
                </div>

                <div className="mt-6">
                    <Link
                        href="/admin/transactions"
                        className="inline-block bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
                    >
                        ← Back to Transactions
                    </Link>
                </div>
            </div>
        </AdminLayout>
    );
}
