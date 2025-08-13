import React from "react";
import AdminLayout from "../../../Layouts/AdminLayout.jsx";

export default function DetailUser({ user, orders, wishlist, wallet, transactions, messages, notifications }) {
    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* User Info */}
                <div className="bg-white p-4 rounded shadow">
                    <h2 className="text-xl font-bold mb-4">User Information</h2>
                    <div className="flex items-center space-x-4">
                        {user.profile_picture && (
                            <img src={user.profile_picture} alt={user.username} className="w-20 h-20 rounded-full object-cover" />
                        )}
                        <div>
                            <p><strong>Full Name:</strong> {user.full_name || "-"}</p>
                            <p><strong>Username:</strong> {user.username}</p>
                            <p><strong>Email:</strong> {user.email}</p>
                            <p><strong>Phone:</strong> {user.phone || "-"}</p>
                            <p><strong>Gender:</strong> {user.gender || "-"}</p>
                            <p><strong>Date of Birth:</strong> {user.date_of_birth || "-"}</p>
                            <p><strong>Country:</strong> {user.country || "-"}</p>
                            <p><strong>Address:</strong> {user.address || "-"}</p>
                        </div>
                    </div>
                </div>

                {/* Orders */}
                <div className="bg-white p-4 rounded shadow">
                    <h2 className="text-xl font-bold mb-4">Orders</h2>
                    <table className="w-full text-left border">
                        <thead>
                        <tr>
                            <th>Order #</th>
                            <th>Status</th>
                            <th>Total</th>
                            <th>Date</th>
                        </tr>
                        </thead>
                        <tbody>
                        {orders.map(order => (
                            <tr key={order.id}>
                                <td>{order.order_number}</td>
                                <td>{order.status}</td>
                                <td>${order.total_price}</td>
                                <td>{new Date(order.order_date).toLocaleDateString()}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                {/* Wishlist */}
                <div className="bg-white p-4 rounded shadow">
                    <h2 className="text-xl font-bold mb-4">Wishlist</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {wishlist.map(item => (
                            <div key={item.id} className="border p-2 rounded">
                                {item.image && <img src={item.image} alt={item.title} className="w-full h-32 object-cover rounded" />}
                                <p className="font-semibold">{item.title}</p>
                                <p>${item.price}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Wallet */}
                {wallet && (
                    <div className="bg-white p-4 rounded shadow">
                        <h2 className="text-xl font-bold mb-4">Wallet</h2>
                        <p><strong>Balance:</strong> ${wallet.balance}</p>
                    </div>
                )}

                {/* Transactions */}
                {transactions.length > 0 && (
                    <div className="bg-white p-4 rounded shadow">
                        <h2 className="text-xl font-bold mb-4">Transactions</h2>
                        <ul>
                            {transactions.map(tx => (
                                <li key={tx.id}>
                                    {tx.transaction_type} - ${tx.amount} on {new Date(tx.timestamp).toLocaleDateString()}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Messages */}
                {messages.length > 0 && (
                    <div className="bg-white p-4 rounded shadow">
                        <h2 className="text-xl font-bold mb-4">Messages</h2>
                        <ul>
                            {messages.map(msg => (
                                <li key={msg.id}>
                                    From {msg.sender__username}: {msg.subject}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Notifications */}
                {notifications.length > 0 && (
                    <div className="bg-white p-4 rounded shadow">
                        <h2 className="text-xl font-bold mb-4">Notifications</h2>
                        <ul>
                            {notifications.map(note => (
                                <li key={note.id}>
                                    {note.message} {note.link && <a href={note.link} className="text-blue-500">View</a>}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
