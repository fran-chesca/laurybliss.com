// src/js/Pages/Dashboard/Orders.jsx
import React from 'react';
import { Head, usePage } from '@inertiajs/react';

export default function Orders() {
  const { orders = [] } = usePage().props;

  const renderStatusSteps = (status) => {
    const steps = ['Order Placed', 'Confirmed', 'Shipped', 'Delivered'];
    const currentIndex = steps.indexOf(status);
    return (
      <div className="flex items-center space-x-2 text-sm">
        {steps.map((step, i) => (
          <div
            key={i}
            className={`px-2 py-1 rounded-full ${
              i <= currentIndex ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            {step}
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <Head title="Ma commande" />
      <div className="p-4 mt-20">
        <h1 className="text-2xl font-bold mb-4">Mes Commandes</h1>

        {orders.length === 0 ? (
          <p>Vous n'avez encore passé aucune commande.</p>
        ) : (
        orders.map((order) => (
          <div key={order.id} className="border rounded-md p-4 mb-6 bg-white shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-lg font-semibold">Commande #{order.id}</h2>
              <span className="text-sm text-gray-600">Date: {order.date}</span>
            </div>

            {/* Products */}
            <div className="flex space-x-4 overflow-x-auto pb-2">
              {order.products.map((product, idx) => (
                <div key={idx} className="flex items-center space-x-3">
                  <img src={product.image} alt={product.title} className="w-16 h-16 rounded object-cover" />
                  <div>
                    <p className="font-medium text-gray-800">{product.title}</p>
                    <p className="text-sm text-gray-600">Quantité: {product.quantity}</p>
                    <p className="text-sm text-gray-600">Prix: {product.price}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Status Tracker */}
            <div className="mt-4">
              <p className="text-sm font-semibold text-gray-700 mb-1">Statut:</p>
              {renderStatusSteps(order.status)}
              <p className="text-xs text-gray-500 mt-1">Livraison estimée: {order.deliveryDate}</p>
            </div>

            {/* Order Details */}
            <div className="mt-4 text-sm text-gray-700">
              <p><strong>Adresse de livraison:</strong> {order.address}</p>
              <p><strong>Méthode de paiement:</strong> {order.paymentMethod}</p>
              <p><strong>Méthode de livraison:</strong> {order.deliveryMethod}</p>
              <p><strong>Total:</strong> {order.total}</p>
              <p><strong>Notes:</strong> {order.notes}</p>
            </div>

            {/* Actions */}
            <div className="mt-4 space-x-2">
              <button className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-white rounded">Annuler</button>
              <button className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded">Demander un retour</button>
              <button className="px-3 py-1 bg-gray-300 hover:bg-gray-400 text-black rounded">Télécharger la facture</button>
            </div>
          </div>
            ))
        )}
      </div>
    </>
  );
}
