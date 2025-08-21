import React, { useState, useEffect } from 'react';
import { Link } from '@inertiajs/react';
import { Head, usePage } from '@inertiajs/react';
import toast from 'react-hot-toast';
import { useCart } from '../components/CartContext.jsx';
import { currencies, useCurrency } from '../components/CurrencyContext.jsx';
import { FiShoppingCart } from 'react-icons/fi';
import { router } from '@inertiajs/react';
import UserLayout from '../../Layouts/UserLayout.jsx'
export default function Wishlist({ setIsCartOpen, isCartHovered, setIsCartHovered }) {
    const { wishlist = [] } = usePage().props;
    const { cart, setCart } = useCart();
    const { selectedCurrency, setSelectedCurrency, convertAmount } = useCurrency();

    // Sync currency from localStorage
    useEffect(() => {
        const code = localStorage.getItem('currency');
        const found = currencies.find(c => c.code === code);
        if (found) setSelectedCurrency(found);
    }, []);

    useEffect(() => {
        localStorage.setItem('currency', selectedCurrency.code);
    }, [selectedCurrency]);

    const handleAddToCart = product => {
        setCart(prev => {
            const total = prev.reduce((sum, i) => sum + i.quantity, 0);
            if (total >= 10) {
                toast.error('Cart limit reached. You can only have up to 10 items.');
                return prev;
            }
            const exists = prev.find(i => i.id === product.id);
            if (exists) {
                return prev.map(i =>
                    i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
                );
            }
            return [
                ...prev,
                {
                    id: product.id,
                    title: product.title,
                    price: product.price,
                    image_url: product.image_url,
                    quantity: 1,
                    size: '',
                    category: product.category_name,
                },
            ];
        });
        toast.success('Added to cart!');
        setIsCartOpen(true);
    };

    const handleRemove = productId => {
        setCart(prev => prev.filter(i => i.id !== productId));
        toast.success('Removed from cart.');
    };
    const [activeTab, setActiveTab] = useState('Profile');
    // --- Pagination state ---
    const [currentPage, setCurrentPage] = useState(1);
    const perPage = 4;
    const totalPages = Math.ceil(wishlist.length / perPage);


    const [localWishlist, setLocalWishlist] = useState(wishlist);
    const start = (currentPage - 1) * perPage;
    const paged = localWishlist.slice(start, start + perPage);


    const handleRemoveFromWishlist = (wishlistId) => {
        router.post(`/users/wishlist/${wishlistId}/`, {}, {
            onSuccess: () => {
                setLocalWishlist(prev => prev.filter(i => i.id !== wishlistId)); // match wishlist.id
                toast.success('Removed from wishlist.');
            },
            onError: () => {
                toast.error('Failed to remove item.');
            },
        });
    };



    const productCount = cart.reduce((sum, item) => sum + item.quantity, 0);



    return (
        <UserLayout>
            <div className="flex min-h-screen bg-gray-100">
            {/* Sidebar */}

            {/* Main Content */}
            <main className="flex-1 p-6 mt-[-6rem]">
                <Head title="Ma Liste de souhaits" />
                <div className="p-4 mt-20 max-w-5xl mx-auto">
                    <div className="flex items-center justify-between mb-6">
                        <h1 className="text-2xl font-bold">Ma Liste de souhaits</h1>

                        <div className="relative cursor-pointer" onClick={() => setIsCartOpen(true)}>
                            <FiShoppingCart className="text-green-500 text-2xl" />
                            {productCount > 0 && (
                                <span className="absolute -top-1 -right-2 bg-red-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                {productCount}
            </span>
                            )}
                        </div>
                    </div>


                    {wishlist.length === 0 ? (
                        <p className="text-center text-gray-500">Votre liste de souhaits est vide.</p>
                    ) : (
                        <div className="grid gap-6">
                            {paged.map(item => (
                                <div
                                    key={item.id}
                                    className="bg-white rounded-lg shadow p-5 flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6"
                                >
                                    <img
                                        src={item.product.image_url || '/placeholder.jpg'}
                                        alt={item.product.title}
                                        className="w-full md:w-32 h-32 object-cover rounded"
                                    />

                                    <div className="flex-1 space-y-2">
                                        <a
                                            href={`/products/${item.product.slug}`}
                                            className="text-lg font-semibold hover:underline"
                                        >
                                            {item.product.title}
                                        </a>
                                        <div className="flex items-baseline space-x-3">
                    <span className="text-xl font-bold">
                      {convertAmount(item.product.price).toFixed(2)}
                        <span className="ml-1">{selectedCurrency.symbol}</span>
                    </span>
                                            {item.product.in_stock ? (
                                                <span className="text-sm text-green-600">En stock</span>
                                            ) : (
                                                <span className="text-sm text-red-500">En rupture</span>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-400">
                                            Ajouté le: {new Date(item.added_at).toLocaleDateString()}
                                        </p>
                                        {item.price_dropped && (
                                            <p className="text-xs text-yellow-600 font-semibold">
                                                🔻 Le prix a baissé récemment!
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex flex-col space-y-2">
                                        <button
                                            onClick={() => handleAddToCart(item.product)}
                                            className="bg-green-700 text-white px-4 py-2 rounded hover:bg-green-800 transition cursor-pointer"
                                        >
                                            🛒 Ajouter au panier
                                        </button>
                                        <button
                                            onClick={() => handleRemoveFromWishlist(item.id)}  // <-- use wishlist.id
                                            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition cursor-pointer"
                                        >
                                            ❌ Supprimer
                                        </button>

                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                {/* Pagination Controls */}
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
            </main>
        </div>
        </UserLayout>
    );
}