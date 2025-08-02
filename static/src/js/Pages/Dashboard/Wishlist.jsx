import React from 'react'
import { Head, usePage, router } from '@inertiajs/react';


export default function Wishlist() {
  const { wishlist = [] } = usePage().props;

  const handleAddToCart = (productId) => {
    router.post('/cart/add', { product_id: productId });
  };

  const handleRemoveFromWishlist = (productId) => {
    router.delete(`/wishlist/${productId}`);
  };

  return (
    <>
      <Head title="Liste de souhaits" />
      <div className="p-4 mt-20">
        <h1 className="text-2xl font-bold mb-4">Ma Liste de souhaits</h1>

        {wishlist.length === 0 ? (
          <p>Votre liste de souhaits est vide.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {wishlist.map((item) => (
              <div key={item.id} className="border p-4 rounded shadow flex items-center space-x-4">
                <img
                  src={item.product.image_url || '/placeholder.jpg'}
                  className="w-20 h-20 object-cover rounded"
                  alt={item.product.title}
                />
                <div className="flex-1">
                  <h2 className="text-lg font-semibold">
                    <a href={`/products/${item.product.slug}`}>{item.product.title}</a>
                  </h2>
                  <p className="text-sm text-gray-500">{item.product.price} FCFA</p>
                  <p className={`text-sm ${item.product.in_stock ? 'text-green-600' : 'text-red-500'}`}>
                    {item.product.in_stock ? 'En stock' : 'En rupture'}
                  </p>
                  <p className="text-xs text-gray-400">Ajouté le: {item.date_added}</p>
                  {item.product.has_price_drop && (
                    <p className="text-xs text-yellow-600 font-semibold">🔻 Le prix a baissé récemment!</p>
                  )}
                </div>
                <div className="space-y-2 text-sm">
                  <button
                    onClick={() => handleAddToCart(item.product.id)}
                    className="bg-blue-600 text-white px-3 py-1 rounded w-full"
                  >
                    🛒 Ajouter au panier
                  </button>
                  <button
                    onClick={() => handleRemoveFromWishlist(item.product.id)}
                    className="bg-red-500 text-white px-3 py-1 rounded w-full"
                  >
                    ❌ Retirer
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
