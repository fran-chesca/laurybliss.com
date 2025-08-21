import React, { useEffect, useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import UserLayout from '../../Layouts/UserLayout.jsx';

export default function Orders() {
  const { orders = [] } = usePage().props;
    const [currentPage, setCurrentPage] = useState(1);
    const perPage = 4;
    const totalPages = Math.ceil(orders.length / perPage);

    const start = (currentPage - 1) * perPage;
    const paged = orders.slice(start, start + perPage);

  return (
      <UserLayout>
        <Head title="Mes Commandes" />
        <div className="p-4 mt-0">
          <h1 className="text-2xl font-bold mb-4">Mes Commandes</h1>

          {orders.length === 0 ? (
              <p>Vous n'avez encore passé aucune commande.</p>
          ) : (
              paged.map((order) => (
                  <div key={order.id} className="border rounded-md p-4 mb-6 bg-white shadow-sm">
                    <div className="flex justify-between items-center mb-2">
                      <h2 className="text-lg font-semibold">Commande #{order.id}</h2>
                      <span className="text-sm text-gray-600">Date: {order.createdAt}</span>
                    </div>

                    {/* Product Info */}
                    <div className="flex items-center space-x-4">
                      <img
                          src={order.product.image}
                          alt={order.product.title}
                          className="w-16 h-16 rounded object-cover"
                      />
                      <div>
                        <p className="font-medium text-gray-800">{order.product.title}</p>
                        <p className="text-sm text-gray-600">Quantité: {order.quantity}</p>
                        <p className="text-sm text-gray-600">Prix: {order.product.price}</p>
                      </div>
                    </div>

                    {/* Status */}
                    <div className="mt-4">
                      <p className="text-sm  font-semibold text-gray-700 mb-1">Statut:</p>
                        <span className='border  text-white rounded-2xl p-1 bg-green-500'> {(order.status)}</span>

                    </div>

                    {/* Order Details */}
                    <div className="mt-4 text-sm text-gray-700">
                      <p><strong>Adresse de livraison:</strong> {order.deliveryAddress}</p>
                      <p><strong>Ville:</strong> {order.city}</p>
                      <p><strong>Code postal:</strong> {order.zipCode}</p>
                      <p><strong>Pays:</strong> {order.country}</p>
                      <p><strong>Méthode de paiement:</strong> {order.paymentMethod}</p>
                      <p><strong>Total:</strong> {order.total}</p>
                    </div>
                  </div>
              ))
          )}
        </div>
          <div className="flex justify-center items-center space-x-4 mt-8">
              <button
                  onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
              >
                  Précédent
              </button>
              <span>
                  Page {currentPage} / {totalPages}
                </span>
              <button
                  onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
              >
                  Suivant
              </button>
          </div>

      </UserLayout>
  );
}
