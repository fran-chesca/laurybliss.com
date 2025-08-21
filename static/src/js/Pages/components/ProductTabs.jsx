import React, { useEffect, useState } from 'react';
import { useCart } from './CartContext.jsx';
import ShopSidebar from './ShopSidebar.jsx';
import { Head, Link, usePage } from '@inertiajs/react';
import { currencies, useCurrency } from './CurrencyContext.jsx';
import toast from 'react-hot-toast';
import {FiHeart, FiShare2} from "react-icons/fi";
import {FaFacebook, FaWhatsapp} from "react-icons/fa";

function ProductCard({
                         id,
                         slug,
                         image_url,
                         hover_image_url,
                         title,
                         reviews_count,
                         price,
                         original_price,
                         is_new,
                         is_best,
                         save_amount,
                         rating = 0,
                         setIsCartOpen,
                         isCartOpen,
                         category,
                     }) {
    const product = {
        id,
        image: image_url,
        title,
        reviews: reviews_count,
        price,
        originalPrice: original_price,
        quantity: 1,
        size: '',
    };

    const { cart, setCart } = useCart();
    const [isHovered, setIsHovered] = useState(false);

    const handleAddToCart = () => {
        setCart(prevCart => {
            const totalQuantity = prevCart.reduce((sum, item) => sum + item.quantity, 0);

            // Prevent adding more than 10 total items
            if (totalQuantity >= 10) {
                toast.error('Cart limit reached. You can only have up to 10 items.');
                return prevCart;
            }

            const existing = prevCart.find(i => i.id === product.id);

            if (existing) {
                // Only add if still under 10 limit
                if (totalQuantity + 1 > 10) {
                    toast.error('Cart limit reached. You can only have up to 10 items.');
                    return prevCart;
                }

                return prevCart.map(i =>
                    i.id === product.id
                        ? { ...i, quantity: i.quantity + 1 }
                        : i
                );
            }

            // Add new item if still under 10
            return [...prevCart, { ...product, quantity: 1 }];
        });

        setIsCartOpen(true);
    };


    const handleRemoveFromCart = id =>
        setCart(prev => prev.filter(i => i.id !== id));

    useEffect(() => {
        document.body.style.overflow = isCartOpen ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [isCartOpen]);

    const { selectedCurrency, setSelectedCurrency, convertAmount } = useCurrency();
    useEffect(() => {
        const code = localStorage.getItem('currency');
        const cur = currencies.find(c => c.code === code);
        if (cur) setSelectedCurrency(cur);
    }, []);
    useEffect(() => {
        localStorage.setItem('currency', selectedCurrency.code);
    }, [selectedCurrency]);

    const { wishlist = [] } = usePage().props;
    const [wishlistIds, setWishlistIds] = useState(() =>
        wishlist.map(item => item.product.id)
    );

    useEffect(() => {
        const ids = wishlist.map(item => item.product.id);
        setWishlistIds(ids);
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

    return (
        <div className="rounded-lg overflow-hidden shadow-sm w-full bg-white relative">
            <div className="absolute top-1 left-1 flex flex-col items-start space-y-0.5 z-20 w-max">
                {is_new && (
                    <span className="bg-green-700 text-white text-xs px-2 py-1 rounded inline-block">
                                          NEW
                                        </span>
                )}
                {is_best && (
                    <span className="bg-black text-white text-xs px-2 py-1 rounded inline-block">
                                          BEST
                                        </span>
                )}
                {save_amount != null && (
                    <span className="bg-red-600 text-white text-xs px-2 py-1 rounded inline-block">
                                          SAVE {save_amount}{selectedCurrency.symbol}
                                        </span>
                )}
            </div>


            <Link href={`/products/${slug}`}>
                <div className="relative w-full h-48 group">
                    {/* Icons, hidden until hover */}
                    <div className="absolute top-2 right-2 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <button
                            onClick={async e => {
                                e.preventDefault();
                                try {
                                    const res = await fetch('/products/api/wishlist/', {
                                        method: 'POST',
                                        credentials: 'include',
                                        headers: {
                                            'Content-Type': 'application/json',
                                            'X-CSRFToken': getCookie('csrftoken'),
                                        },
                                        body: JSON.stringify({ product_id: id }),
                                    });
                                    const payload = await res.json();
                                    if (res.ok) {
                                        toast.success(payload.message);
                                        setWishlistIds(prev => prev.includes(id) ? prev : [...prev, id]);
                                    } else {
                                        toast.error(payload.error || 'Erreur serveur');
                                    }
                                } catch (err) {
                                    console.error(err);
                                    toast.error('Impossible d’ajouter aux favoris');
                                }
                            }}
                            className="p-1 bg-white rounded-full shadow"
                        >
                            <FiHeart className={`w-5 h-5 ${wishlistIds.includes(id) ? 'text-red-500' : 'text-yellow-600'}`} />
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

                            {/* Share options - shown when share button is hovered */}
                            <div className="absolute top-full right-0 mt-2 flex flex-col space-y-2 opacity-0 group-hover/share:opacity-100 transition-opacity">
                                <button
                                    onClick={e => {
                                        e.preventDefault();
                                        const url = `${window.location.origin}/products/${slug}`;
                                        const text = `${title}\nPrice: ${convertAmount(price).toFixed(2)}${selectedCurrency.symbol}\n${url}`;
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
                                        const url = `${window.location.origin}/products/${slug}`;
                                        const text = `${title}\nPrice: ${convertAmount(price).toFixed(2)}${selectedCurrency.symbol}\n${url}`;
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
                        src={isHovered && hover_image_url ? hover_image_url : image_url}
                        alt={title}
                        className="w-full h-48 object-cover transition duration-300"
                        onMouseEnter={() => setIsHovered(true)}
                        onMouseLeave={() => setIsHovered(false)}
                    />
                </div>
            </Link>

            <div className="p-4">
                <Link
                    href={`/products/${slug}`}
                    className="block"
                >
                    <h3 className="text-lg font-bold mb-2">{title}</h3>
                </Link>
                <p className="text-sm text-gray-600">{category?.name}</p>

                <div className="flex items-center text-sm text-gray-600 mb-2 justify-center">
                    {[...Array(5)].map((_, i) => (
                        <span
                            key={i}
                            className={i < Math.round(rating) ? "text-green-500 mr-1" : "text-gray-300 mr-1"}
                        >
              ★
            </span>
                    ))}
                    <span>{reviews_count} Reviews</span>
                </div>
                <div className="flex items-baseline justify-center mb-4">
          <span className="text-xl font-bold text-yellow-500">
            {convertAmount(price).toFixed(2)}
              <span className="ml-1">{selectedCurrency.symbol}</span>
          </span>
                    {original_price && (
                        <span className="ml-2 text-gray-400 line-through">
              {convertAmount(original_price).toFixed(2)}
                            <span className="ml-1">{selectedCurrency.symbol}</span>
            </span>
                    )}
                </div>
                <button
                    onClick={handleAddToCart}
                    className="group relative w-full border border-gray-300 py-2 text-center uppercase font-bold overflow-hidden"
                >
          <span className="relative z-10 transition-colors duration-300 group-hover:text-white">
            Add to cart
          </span>
                    <span className="absolute inset-0 bg-green-700 transform scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
                </button>
            </div>

            <ShopSidebar
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                cart={cart}
                setCart={setCart}
                handleRemoveFromCart={handleRemoveFromCart}
            />
        </div>
    );
}


export default function ProductTabs({ isCartOpen, setIsCartOpen }) {
    const { productsByCategory = {} } = usePage().props;
    const subcatGroup = productsByCategory["Subcategories"] || {};

    const subcategories = Object.keys(subcatGroup)
        .filter(key => key !== '__all__')
        .slice(0, 3); // Only take first 3 subcategories

    const [activeSubcatTab, setActiveSubcatTab] = useState(subcategories[0] || '');

    useEffect(() => {
        if (subcategories.length > 0 && !subcategories.includes(activeSubcatTab)) {
            setActiveSubcatTab(subcategories[0]);
        }
    }, [subcategories]);

    const getTabImage = (subcat) => {
        const arr = subcatGroup[subcat];
        return arr?.[0]?.image_url || '';
    };

    const activeProducts = (subcatGroup[activeSubcatTab] || []).slice(0, 4);

    return (
        <>
            <Head title="Product Lines" />

            {/* Subcategory tabs */}
            <nav className="flex border-b mb-4 overflow-x-auto">
                {subcategories.map(subcat => (
                    <button
                        key={subcat}
                        onClick={() => setActiveSubcatTab(subcat)}
                        className={`px-6 py-2 text-lg font-bold transition whitespace-nowrap ${
                            activeSubcatTab === subcat
                                ? 'text-gray-900 border-b-2 border-gray-900'
                                : 'text-gray-500 hover:text-gray-800'
                        }`}
                    >
                        {subcat}
                    </button>
                ))}
            </nav>

            {/* Product grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mt-2">
                {/* Subcategory image */}
                <div className="md:col-span-2">
                    {getTabImage(activeSubcatTab) && (
                        <img
                            src={getTabImage(activeSubcatTab)}
                            alt={`${activeSubcatTab || ''} Model`}
                            className="w-full h-96 md:h-[50rem] rounded-lg object-cover"
                        />
                    )}
                </div>

                {/* Product cards */}
                <div className="md:col-span-2 grid grid-cols-2 gap-5 h-100">
                    {activeProducts.length > 0 ? (
                        activeProducts.map(p => (
                            <ProductCard
                                key={p.id}
                                {...p}
                                setIsCartOpen={setIsCartOpen}
                                isCartOpen={isCartOpen}
                            />
                        ))
                    ) : (
                        <p className="text-gray-500 col-span-2 text-center">
                            No products available in this category.
                        </p>
                    )}
                </div>
            </div>
        </>
    );
}


