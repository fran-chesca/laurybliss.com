// src/Pages/ProductList.jsx
import React, { useState, useMemo, useEffect } from 'react';
import { Head, Link, usePage, router } from '@inertiajs/react';
import ShopToolbar from './components/ShopToolbar.jsx';
import { AnimatePresence, motion } from 'framer-motion';
import { useMegaMenu } from './components/MegaMenuContext.jsx';
import toast from 'react-hot-toast';
import { useCart } from './components/CartContext.jsx';
import { currencies, useCurrency } from './components/CurrencyContext.jsx';
import ShopSidebar from './components/ShopSidebar.jsx';
import Filter from './components/Filter.jsx';
import { useFilter } from "./components/FilterContext.jsx";
import { FiShare2 } from 'react-icons/fi';
import {FaFacebook, FaWhatsapp, FaHeart} from 'react-icons/fa';

export default function ProductList({ setIsCartOpen, isCartOpen }) {
    const { products, activeCategories = [], categories = {} } = usePage().props;
    const { filters, setFilters, sortOption, layout } = useFilter();
    const { selectedCurrency, setSelectedCurrency, convertAmount } = useCurrency();

    // Initialize filters with server data
    useEffect(() => {
        if (activeCategories.length > 0) {
            setFilters({
                categories: activeCategories,
                priceRange: [0, 1000000]
            });
        }
    }, [activeCategories, setFilters]);

    // 1) Filtering & sorting
    const filteredProducts = useMemo(() => {
        let result = [...products];

        if (filters.categories.length) {
            result = result.filter(
                p => p.category && filters.categories.includes(p.category.name)
            );
        }

        result = result.filter(
            p => p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1]
        );

        switch (sortOption) {
            case 'price-low-to-high':
                return [...result].sort((a, b) => a.price - b.price);
            case 'price-high-to-low':
                return [...result].sort((a, b) => b.price - a.price);
            case 'az':
                return [...result].sort((a, b) => a.title.localeCompare(b.title));
            case 'za':
                return [...result].sort((a, b) => b.title.localeCompare(a.title));
            case 'best-selling':
                return [...result].sort((a, b) => (b.is_best === true) - (a.is_best === true));
            case 'date-new-to-old':
                return [...result].sort((a, b) => {
                    const dateA = new Date(a.created_at);
                    const dateB = new Date(b.created_at);
                    return isNaN(dateB) || isNaN(dateA) ? 0 : dateB - dateA;
                });
            case 'date-old-to-new':
                return [...result].sort((a, b) => {
                    const dateA = new Date(a.created_at);
                    const dateB = new Date(b.created_at);
                    return isNaN(dateA) || isNaN(dateB) ? 0 : dateA - dateB;
                });
            default:
                return result;
        }
    }, [products, filters, sortOption]);

    // 2) Handlers
    const handleFilterChange = updated => {
        setFilters(updated);
        router.get(
            '/products',
            { category: updated.categories, min_price: updated.priceRange[0], max_price: updated.priceRange[1] },
            { preserveState: true, replace: true }
        );
    };
    const handleRemoveCategory = cat => {
        handleFilterChange({
            ...filters,
            categories: filters.categories.filter(c => c !== cat),
        });
    };
    const handleClearAll = () => handleFilterChange({ categories: [], priceRange: [0, Infinity] });

    // 3) Toolbar & sidebar visibility
    const pathname = typeof window !== 'undefined'
        ? window.location.pathname.replace(/\/+$/, '')
        : '/';
    const hideLayoutPatterns = [/^\/checkout$/, /^\/products\/\d+\/review/];
    const shouldHideLayout = hideLayoutPatterns.some(rx => rx.test(pathname));
    const isShopAllPage = pathname.startsWith('/products');
    const { isMegaOpen } = useMegaMenu();

    // 4) Cart logic
    const { cart, setCart } = useCart();
    const handleAddToCart = (product) => {
        if (!product.is_in_stock || (product.stock_quantity ?? 0) <= 0) {
            toast.error('This product is out of stock');
            return;
        }

        setCart(prev => {
            const total = prev.reduce((sum, x) => sum + x.quantity, 0);
            if (total >= 10) {
                toast.error('Cart limit reached.');
                return prev;
            }

            const found = prev.find(x => x.id === product.id);
            if (found) {
                // Check stock availability
                if (found.quantity >= (product.stock_quantity ?? 0)) {
                    toast.error(`Only ${product.stock_quantity ?? 0} available in stock`);
                    return prev;
                }
                return prev.map(x =>
                    x.id === product.id ? { ...x, quantity: x.quantity + 1 } : x
                );
            }

            const categoryName = product.category?.name || 'Uncategorized';
            const imageUrl = (product.images && product.images.length > 0) ? product.images[0] : '';

            return [
                ...prev,
                {
                    ...product,
                    image_url: imageUrl,
                    quantity: 1,
                    size: '',
                    category: categoryName,
                    price: product.price,
                    original_price: product.original_price,
                },
            ];
        });

        setIsCartOpen(true);
    };


    const handleRemoveFromCart = id => setCart(c => c.filter(x => x.id !== id));

    // 5) Currency persistence
    useEffect(() => {
        document.body.style.overflow = isCartOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [isCartOpen]);
    useEffect(() => {
        const code = localStorage.getItem('currency');
        const saved = currencies.find(c => c.code === code);
        if (saved) setSelectedCurrency(saved);
    }, []);
    useEffect(() => {
        localStorage.setItem('currency', selectedCurrency.code);
    }, [selectedCurrency]);

    const { wishlist = [] } = usePage().props;
    // Initialize from localStorage if present
    const [wishlistIds, setWishlistIds] = useState(() => {
        const saved = localStorage.getItem('wishlistIds');
        return saved ? JSON.parse(saved) : wishlist.map(item => item.id);
    });

// Whenever wishlistIds changes, update localStorage
    useEffect(() => {
        localStorage.setItem('wishlistIds', JSON.stringify(wishlistIds));
    }, [wishlistIds]);



// Fetch wishlist from API on mount
    useEffect(() => {
        const fetchWishlist = async () => {
            try {
                const res = await fetch('/products/api/wishlist/', {
                    credentials: 'include',
                });
                const data = await res.json();
                if (res.ok) {
                    setWishlistIds(data.wishlist_ids); // Initialize state from server
                }
            } catch (err) {
                console.error('Failed to load wishlist', err);
            }
        };

        fetchWishlist();
    }, []);




    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                // Does this cookie string begin with the name we want?
                if (cookie.startsWith(name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }

    useEffect(() => {
        // Fetch wishlist from API when the page loads
        const fetchWishlist = async () => {
            try {
                const res = await fetch('/products/api/wishlist/', {
                    credentials: 'include',
                });
                const data = await res.json();
                if (res.ok) {
                    setWishlistIds(data.wishlist_ids); // Array of product IDs
                }
            } catch (err) {
                console.error('Failed to load wishlist', err);
            }
        };

        fetchWishlist();
    }, []);

    const toggleWishlist = async (productId) => {
        // Optimistically update UI
        setWishlistIds(prev =>
            prev.includes(productId)
                ? prev.filter(id => id !== productId)
                : [...prev, productId]
        );

        try {
            const res = await fetch('/products/api/wishlist/', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCookie('csrftoken'),
                },
                body: JSON.stringify({ product_id: productId }),
            });

            const payload = await res.json();

            if (!res.ok) {
                // Revert change on error
                setWishlistIds(prev =>
                    prev.includes(productId)
                        ? prev.filter(id => id !== productId)
                        : [...prev, productId]
                );
                toast.error(payload.error || 'Erreur serveur');
            } else {
                toast.success(payload.message);
            }
        } catch (err) {
            console.error(err);
            // Revert change if network fails
            setWishlistIds(prev =>
                prev.includes(productId)
                    ? prev.filter(id => id !== productId)
                    : [...prev, productId]
            );
            toast.error('Impossible d’ajouter aux favoris');
        }
    };



    return (
        <>
            <Head title="Products" />
            {/* Product Grid */}
            <div className="container mx-auto px-4 py-10 mt-[10rem]">
                {(filters.categories || []).length > 0 && (
                    <div className="container mx-auto px-4">
                        <div className="flex flex-wrap items-center gap-2 mb-4">
                            {(filters.categories || []).map(cat => (
                                <div
                                    key={cat}
                                    className="inline-flex items-center bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-lg hover:bg-purple-300 select-none"
                                    style={{ zIndex: 20, position: 'relative' }}
                                >
                                    <span>{cat}</span>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            e.preventDefault();
                                            handleRemoveCategory(cat);
                                        }}
                                        className="ml-2 font-bold focus:outline-none cursor-pointer"
                                        aria-label={`Remove category ${cat}`}
                                        type="button"
                                    >
                                        X
                                    </button>
                                </div>
                            ))}
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleClearAll();
                                }}
                                className="relative z-20 bg-gray-200 text-gray-800 text-sm px-3 py-1 rounded-lg cursor-pointer"
                                style={{ zIndex: 20, position: 'relative' }}
                            >
                                Clear All
                            </button>
                        </div>
                    </div>
                )}

                <div className={`grid grid-cols-1 ${layout} gap-6`}>
                    <AnimatePresence>
                        {filteredProducts.length > 0
                            ? filteredProducts.map((p, i) => (
                                <motion.div
                                    key={`${p.type}-${p.id}`}
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.4, delay: i * 0.05 }}
                                >
                                    {layout === "grid-cols-6" ? (
                                        <Link href={`/products/${p.slug}`} className="block text-center group">
                                            <div className="relative w-full aspect-square overflow-hidden">
                                                <img
                                                    src={p.images[0]}
                                                    alt={p.title}
                                                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                />
                                            </div>
                                            <h4 className="mt-2 text-sm font-medium text-gray-800 group-hover:text-black line-clamp-2">
                                                {p.title}
                                            </h4>
                                        </Link>
                                    ) : (
                                        <div className="bg-white shadow rounded overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer">
                                            <Link href={`/products/${p.slug}`}>
                                                <div className="relative w-full h-64 group">
                                                    {/* Icons, hidden until hover */}
                                                    <div className="absolute top-2 right-2 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                                        <button
                                                            onClick={e => {
                                                                e.preventDefault();
                                                                toggleWishlist(p.id);
                                                            }}
                                                            className="p-1 bg-white rounded-full shadow"
                                                        >
                                                            <FaHeart
                                                                className={`w-5 h-5 ${
                                                                    wishlistIds.includes(p.id) ? 'text-red-500' : 'text-yellow-600'
                                                                }`}
                                                            />

                                                        </button>

                                                        {/* Share button container */}
                                                        <div className="relative group/share">
                                                            {/* Share button */}
                                                            <button
                                                                onClick={e => { e.preventDefault(); /* share logic */ }}
                                                                className="p-1 bg-white rounded-full shadow hover:bg-gray-50"
                                                            >
                                                                <FiShare2 className="text-green-600 w-5 h-5" />
                                                            </button>

                                                            {/* Share options – shown only when the share button is hovered */}
                                                            <div className="absolute top-full right-0 mt-2 flex flex-col space-y-2 opacity-0 group-hover/share:opacity-100 transition-opacity">
                                                                {/* …inside your map, replacing only the two onClick handlers… */}
                                                                <button
                                                                    onClick={e => {
                                                                        e.preventDefault();
                                                                        const url = `${window.location.origin}/products/${p.slug}`;
                                                                        const text = `${p.title}\nPrice: ${convertAmount(p.price).toFixed(2)}${selectedCurrency.symbol}\n${url}`;
                                                                        window.open(
                                                                            `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
                                                                            '_blank'
                                                                        );
                                                                    }}
                                                                    className="p-1 bg-blue-600 text-white rounded-full shadow hover:bg-blue-700"
                                                                >
                                                                    <FaFacebook className="w-4 h-4" />
                                                                </button>
                                                                <button
                                                                    onClick={e => {
                                                                        e.preventDefault();
                                                                        const url = `${window.location.origin}/products/${p.slug}`;
                                                                        const text = `${p.title}\nPrice: ${convertAmount(p.price).toFixed(2)}${selectedCurrency.symbol}\n${url}`;
                                                                        window.open(
                                                                            `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`,
                                                                            '_blank'
                                                                        );
                                                                    }}
                                                                    className="p-1 bg-green-500 text-white rounded-full shadow hover:bg-green-600"
                                                                >
                                                                    <FaWhatsapp className="w-4 h-4" />
                                                                </button>

                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* The product image */}
                                                    <img
                                                        src={p.images[0]}
                                                        alt={p.title}
                                                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                    />
                                                </div>
                                            </Link>


                                            <div className="p-4">
                                                <Link
                                                    href={`/products/${p.slug}`}
                                                    className="block text-xl font-semibold mb-2"
                                                >
                                                    <h4 className="text-lg font-semibold">{p.title}</h4>
                                                </Link>
                                                {p.type !== 'group' && (
                                                    <p className="text-sm text-gray-600">
                                                        {p.category ? p.category.name : 'Uncategorized'}
                                                    </p>
                                                )}
                                                <div className="flex items-center text-sm text-gray-600 mb-2">
                                                    {[...Array(5)].map((_, idx) => (
                                                        <span
                                                            key={idx}
                                                            className={
                                                                idx < Math.round(p.reviews_count)
                                                                    ? 'text-green-900 mr-1'
                                                                    : 'text-gray-300 mr-1'
                                                            }
                                                        >★</span>
                                                    ))}
                                                    <span>{p.reviews_count} Reviews</span>
                                                </div>
                                                <div className="flex items-baseline justify-center mb-4">
          <span className="text-xl font-bold text-yellow-500">
            {convertAmount(p.price).toFixed(2)}
              <span className="ml-1">
              {selectedCurrency.symbol}
            </span>
          </span>
                                                    {p.original_price && (
                                                        <span className="ml-2 text-gray-400 line-through">
              {convertAmount(p.original_price).toFixed(2)}
                                                            <span className="ml-1">
                {selectedCurrency.symbol}
              </span>
            </span>
                                                    )}
                                                </div>
                                                {['group', 'single', 'grouped'].includes(p.type) && (
                                                    <button
                                                        onClick={() => handleAddToCart(p)}
                                                        disabled={!p.is_in_stock || p.stock_quantity <= 0}
                                                        className={`w-full py-2 border border-gray-300 group relative overflow-hidden ${
                                                            !p.is_in_stock || p.stock_quantity <= 0
                                                                ? 'bg-gray-200 cursor-not-allowed'
                                                                : 'hover:shadow-lg'
                                                        }`}
                                                    >
            <span className={`relative z-10 ${
                !p.is_in_stock || p.stock_quantity <= 0
                    ? 'text-gray-500'
                    : 'group-hover:text-white font-semibold'
            }`}>
              {!p.is_in_stock || p.stock_quantity <= 0 ? 'Out of Stock' : 'Add to Cart'}
            </span>
                                                        {(!p.is_in_stock || p.stock_quantity <= 0) ? null : (
                                                            <span className="absolute inset-0 bg-green-700 scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-300"></span>
                                                        )}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </motion.div>

                            ))
                            : (
                                <motion.p className="col-span-full text-center text-gray-500 py-10"
                                          initial={{ opacity: 0, y: 10 }}
                                          animate={{ opacity: 1, y: 0 }}>
                                    No products found.
                                </motion.p>
                            )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Slide-in Cart / Frequently-Bought */}
            <ShopSidebar
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                cart={cart}
                setCart={setCart}
                handleRemoveFromCart={handleRemoveFromCart}
            />
        </>
    );
}