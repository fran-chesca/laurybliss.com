// static/src/js/Pages/Home.jsx

import React, {useState, useEffect, useRef} from 'react';
import {Head, Link, router, usePage} from '@inertiajs/react';
import { useCart } from './components/CartContext.jsx';
import ShopSidebar from './components/ShopSidebar.jsx';
import ProductTabs from './components/ProductTabs.jsx';
import TestimonialCarousel from './components/TestimonialCarousel.jsx';
import CategoryGrid from "./components/CategoryGrid.jsx";
import BrandStorySection from './components/BrandStorySection.jsx';
import { currencies, useCurrency } from "./components/CurrencyContext.jsx";
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';
import {FiChevronDown, FiHeart, FiShare2} from "react-icons/fi";
import {FaCamera, FaFacebook, FaHeart, FaSearch, FaWhatsapp} from "react-icons/fa";

function useResponsiveChunkSize() {
    const [chunkSize, setChunkSize] = useState(4);

    useEffect(() => {
        const updateChunkSize = () => {
            const width = window.innerWidth;
            if (width < 640) setChunkSize(1);
            else if (width < 768) setChunkSize(2);
            else if (width < 1024) setChunkSize(3);
            else setChunkSize(4);
        };

        updateChunkSize();
        window.addEventListener('resize', updateChunkSize);
        return () => window.removeEventListener('resize', updateChunkSize);
    }, []);

    return chunkSize;
}

export default function Home({ setIsCartOpen, isCartOpen, categories }) {
    const { highlightedProducts = [], productsByCategory = {} } = usePage().props;

    const slides = [
        { image: '/static/images/dev8.png', heading: 'Glowing Skin Starts Here', subheading: 'Discover our premium skincare collection for every skin type.' },
        { image: '/static/images/dev4.jpg', heading: 'Professional Makeup', subheading: 'Elevate your look with our high‑quality makeup range.' },
        { image: '/static/images/dev5.jpg', heading: 'Signature Fragrances', subheading: 'Find your signature scent among our exclusive lineup.' },
        { image: '/static/images/dev7.jpg', heading: 'Limited‑Edition Sets', subheading: 'Shop seasonal bundles before they sell out.' },
    ];

    const slideDuration = 4000;
    const [currentSlide, setCurrentSlide] = useState(0);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (busy) return;
        const t = setTimeout(() => {
            setCurrentSlide((s) => (s + 1) % slides.length);
        }, slideDuration);
        return () => clearTimeout(t);
    }, [currentSlide, busy]);

    const goToSlide = (i) => {
        if (i === currentSlide) return;
        setBusy(true);
        setCurrentSlide(i);
        setTimeout(() => setBusy(false), 50);
    };

    const responsiveChunkSize = useResponsiveChunkSize();
    const [chunkIndex, setChunkIndex] = useState(0);
    const [hovered, setHovered] = useState(false);

// ✅ Step 1: Filter for BEST products first
    const bestSellers = highlightedProducts.filter((p) => p.is_best);

// ✅ Step 2: Chunk AFTER filtering
    const chunks = [];
    for (let i = 0; i < bestSellers.length; i += responsiveChunkSize) {
        chunks.push(bestSellers.slice(i, i + responsiveChunkSize));
    }

// ✅ Step 3: Reset index if chunks change
    useEffect(() => {
        if (chunkIndex >= chunks.length) setChunkIndex(0);
    }, [responsiveChunkSize, highlightedProducts]);

// Navigation handlers
    const nextChunk = () => {
        if (chunkIndex < chunks.length - 1) setChunkIndex(chunkIndex + 1);
    };

    const prevChunk = () => {
        if (chunkIndex > 0) setChunkIndex(chunkIndex - 1);
    };

    let cart, setCart;
    try { ({ cart, setCart } = useCart()); }
    catch { cart = []; setCart = () => {}; }

    const [selectedCategory, setSelectedCategory] = useState(null);

    const handleAddToCart = (product) => {
        setSelectedCategory(
            product?.category?.name || 'Unknown'
        );
        setCart(prevCart => {
            const totalQuantity = prevCart.reduce((sum, item) => sum + item.quantity, 0);

            if (totalQuantity >= 10) {
                toast.error('Cart limit reached. You can only have up to 10 items.');
                return prevCart;
            }

            const existingProduct = prevCart.find(item => item.id === product.id);

            if (existingProduct) {
                if (totalQuantity + 1 > 10) {
                    toast.error('Cart limit reached. You can only have up to 10 items.');
                    return prevCart;
                }
                return prevCart.map(item =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            } else {
                return [
                    ...prevCart,
                    {
                        id: product.id,
                        title: product.title,
                        price: product.price,
                        image_url: product.image1 || product.image || (product.images && product.images[0]) || '',
                        quantity: 1,
                        size: '',
                        category: product.category?.name || 'Unknown',
                    }
                ];
            }
        });

        setIsCartOpen(true);
    };


    const handleRemoveFromCart = (id) => setCart((c) => c.filter((x) => x.id !== id));
    const { selectedCurrency, setSelectedCurrency, convertAmount } = useCurrency();

    useEffect(() => {
        document.body.style.overflow = isCartOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [isCartOpen]);

    useEffect(() => {
        const savedCurrencyCode = localStorage.getItem('currency');
        const savedCurrency = currencies.find(c => c.code === savedCurrencyCode);
        if (savedCurrency) setSelectedCurrency(savedCurrency);
    }, []);

    useEffect(() => {
        localStorage.setItem('currency', selectedCurrency.code);
    }, [selectedCurrency]);

    const [query, setQuery] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [selected, setSelected] = useState(null);
    const [isFocused, setIsFocused] = useState(false);
    const debounceRef = useRef(null);


    useEffect(() => {
        if (!query) return setSuggestions([]);
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            fetch(`/products/api/autocomplete/?q=${encodeURIComponent(query)}`)
                .then((res) => res.json())
                .then((data) => setSuggestions(data))
                .catch((err) => console.error("Autocomplete error", err));
        }, 300);
    }, [query]);

    const handleSelect = (item) => {
        setQuery(item.title);
        setSelected(item);
        setIsFocused(false);
        router.get("/products", { q: item.title }, { preserveState: true });
    };

    const handleSearch = () => {
        if (selected?.category) {
            router.get("/products", { category: selected.category });
        } else if (suggestions.length > 0) {
            router.get("/products", { category: suggestions[0].category });
        } else if (query.trim()) {
            router.get("/products", { q: query }, { preserveState: true });
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") handleSearch();
    };

    const searchInputRef = useRef(null);


    const fetchSuggestions = async (query) => {
        if (!query.trim()) {
            setSuggestions([]);
            return;
        }

        try {
            const res = await fetch(`/products/api/products/suggestions/?q=${encodeURIComponent(query)}`);
            if (res.ok) {
                const data = await res.json();
                setSuggestions(data.suggestions || []);
                console.log("Fetched suggestions:", data.suggestions);
            } else {
                console.error('Failed to fetch suggestions:', res.status);
            }
        } catch (err) {
            console.error('Suggestion fetch error:', err);
        }
    };

    useEffect(() => {
        const debounce = setTimeout(() => fetchSuggestions(query), 200);
        return () => clearTimeout(debounce);
    }, [query]);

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
            <Head title="Home" />

            {/* Hero Section */}
            <section className="relative w-full h-screen overflow-hidden">
                {slides.map((s, i) => (
                    <img key={i} src={s.image} alt={s.heading}
                         className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${i === currentSlide ? 'opacity-100' : 'opacity-0'}`} />
                ))}
                <div className="absolute inset-0 bg-opacity-30 flex flex-col justify-center items-start px-8 md:px-20">
                    <h1 className="text-white text-4xl md:text-6xl font-bold mb-4">{slides[currentSlide].heading}</h1>
                    <p className="text-white text-lg md:text-xl mb-6 max-w-lg">{slides[currentSlide].subheading}</p>
                    {/* Search */}
                    <div className="relative w-[500px] z-10">
                        <div className="flex items-center border border-gray-300 bg-white rounded-full overflow-hidden">

                            <input
                                ref={searchInputRef}
                                type="text"
                                placeholder="lululemon sets women"
                                className="flex-1 px-4 py-2 text-sm focus:outline-none"
                                value={query}
                                onChange={(e) => {
                                    setQuery(e.target.value);
                                    setSelected(null);
                                    // Add this to fetch suggestions when typing
                                    fetchSuggestions(e.target.value);
                                }}
                                onFocus={() => {
                                    console.log("Input focused"); // Debugging
                                    setIsFocused(true);
                                    if (query.length > 0) {
                                        fetchSuggestions(query);
                                    }
                                }}
                                onBlur={() => {
                                    // Add slight delay to allow click on suggestions
                                    setTimeout(() => setIsFocused(false), 200);
                                }}
                                onKeyDown={handleKeyDown}
                            />

                            <button
                                onClick={handleSearch}
                                className="bg-yellow-600 text-white px-5 py-2 rounded-full flex items-center gap-2"
                            >
                                <FaSearch />
                                Search
                            </button>
                        </div>

                        {/* Suggestions Dropdown */}
                        {isFocused && suggestions.length > 0 && (
                            <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-md mt-1 max-h-60 overflow-y-auto shadow-lg z-10">
                                {suggestions.map((item, idx) => (
                                    <div
                                        key={idx}
                                        className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                        onMouseDown={() => handleSelect(item)}
                                    >
                                        <span className="font-medium">{item.title}</span>
                                        <span className="text-gray-500 text-xs ml-2">
                            ({item.category})
                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-3">
                    {slides.map((_, i) => (
                        <button key={i} onClick={() => goToSlide(i)} className="relative w-4 h-4 focus:outline-none">
                            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 20 20">
                                <circle cx="10" cy="10" r="8" fill="transparent" stroke="#fff" strokeWidth="2" opacity="0.3" />
                                {i === currentSlide && (
                                    <circle
                                        cx="10" cy="10" r="8"
                                        fill="transparent" stroke="#fff" strokeWidth="2"
                                        strokeDasharray={2 * Math.PI * 8}
                                        strokeDashoffset={2 * Math.PI * 8}
                                        style={{ animation: `progress ${slideDuration}ms linear forwards` }}
                                    />
                                )}
                            </svg>
                            <span className={`absolute inset-0 m-1 rounded-full transition-colors ${i === currentSlide ? 'bg-white' : 'bg-gray-400 bg-opacity-50'}`} />
                        </button>
                    ))}
                    <style>{`@keyframes progress { to { stroke-dashoffset: 0; } }`}</style>
                </div>
            </section>

            {/* Best Sellers Carousel */}
            <section
                className="mt-20 max-w-7xl mx-auto px-4 relative"
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
            >
                <div className="relative flex items-center justify-center mb-6">
                    <h2 className="text-2xl sm:text-4xl font-bold absolute left-1/2 transform -translate-x-1/2">
                        BEST SELLERS
                    </h2>
                    <Link
                        href="/products"
                        className="ml-auto text-green-600 font-semibold hover:underline z-10"
                    >
                        View All →
                    </Link>
                </div>

                <div className="relative">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                        {chunks[chunkIndex]?.map((p) => (
                            <div
                                key={p.id}
                                className="bg-white rounded-lg shadow hover:shadow-lg overflow-hidden relative"
                            >
                                {/* Tags */}
                                <div className="absolute top-1 left-1 flex flex-col items-start space-y-0.5 z-20 w-max">
                                    {/* Updated NEW tag - now based on actual creation date */}
                                    {p.is_new && (
                                        <span className="bg-green-700 text-white text-xs px-2 py-1 rounded inline-block">
                            NEW
                        </span>
                                    )}
                                    {/* Keep other tags the same */}
                                    {p.is_best && (
                                        <span className="bg-black text-white text-xs px-2 py-1 rounded inline-block">
                            BEST
                        </span>
                                    )}
                                    {p.save_amount != null && (
                                        <span className="bg-red-600 text-white text-xs px-2 py-1 rounded inline-block">
                            SAVE {p.save_amount}{selectedCurrency.symbol}
                        </span>
                                    )}
                                </div>


                            {/* Images */}
                                <Link
                                    href={`/products/${p.slug}`}
                                    className="block group relative overflow-hidden h-48 w-full"
                                >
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

                                                {/* Share options - shown when share button is hovered */}
                                                <div className="absolute top-full right-0 mt-2 flex flex-col space-y-2 opacity-0 group-hover/share:opacity-100 transition-opacity">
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
                                            src={p.image1}
                                            alt={p.title}
                                            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ease-in-out group-hover:opacity-0"
                                        />
                                        <img
                                            src={p.image2}
                                            alt={`${p.title} hover`}
                                            className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-500 ease-in-out group-hover:opacity-100"
                                        />
                                    </div>
                                </Link>

                            {/* Info */}
                            <div className="p-4">
                                <Link
                                    href={`/products/${p.slug}`}
                                    className="block text-xl font-semibold mb-2"
                                >
                                    {p.title}
                                </Link>
                                <p className="text-sm text-gray-600">
                                    {p.category ? p.category.name : 'Uncategorized'}
                                </p>
                                <div className="flex items-center text-sm text-gray-600 mb-2">
                                    {[...Array(5)].map((_, idx) => (
                                        <span
                                            key={idx}
                                            className={
                                                idx < Math.round(p.reviews_count)
                                                    ? 'text-green-900 mr-1'
                                                    : 'text-gray-300 mr-1'
                                            }
                                        >
                                                      ★
                                                    </span>
                                    ))}
                                    <span>{p.reviews_count} Reviews</span>
                                </div>
                                <div className="flex items-baseline justify-center mb-4">
                                      <span className="text-xl font-bold text-yellow-500">
                                          {convertAmount(p.price).toFixed(2)}
                                          <span className="ml-1">{selectedCurrency.symbol}</span>
                                      </span>
                                    {p.original_price && (
                                        <span className="ml-2 text-gray-400 line-through">
                                            {convertAmount(p.original_price).toFixed(2)}
                                            <span className="ml-1">{selectedCurrency.symbol}</span>
                                        </span>
                                    )}
                                </div>

                                {/* Add to Cart */}
                                {/* Add to Cart */}
                                <button
                                    aria-label="Add to cart"
                                    onClick={() => handleAddToCart(p)}
                                    disabled={!p.is_in_stock || (p.stock_quantity ?? 0) <= 0}
                                    className={`w-full relative border border-gray-300 py-2 text-center uppercase font-bold overflow-hidden group add-to-cart-btn ${
                                        (!p.is_in_stock || (p.stock_quantity ?? 0) <= 0)
                                            ? 'bg-gray-200 cursor-not-allowed'
                                            : ''
                                    }`}
                                >
  <span
      className={`relative z-10 transition-colors duration-300 ${
          (!p.is_in_stock || (p.stock_quantity ?? 0) <= 0)
              ? 'text-gray-500'
              : 'group-hover:text-white'
      }`}
  >
    {(!p.is_in_stock || (p.stock_quantity ?? 0) <= 0) ? 'Out of Stock' : 'Add to cart'}
  </span>

                                    {(!p.is_in_stock || (p.stock_quantity ?? 0) <= 0) ? null : (
                                        <span className="absolute inset-0 bg-green-700 transform scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100"></span>
                                    )}
                                </button>

                            </div>
                        </div>
                        ))}
                    </div>

                    {/* Chunk Navigation */}
                    {hovered && (
                        <>
                            {chunkIndex > 0 && (
                                <button
                                    onClick={prevChunk}
                                    className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-black text-white p-3 z-10 rounded-full shadow-lg"
                                >
                                    <ChevronLeftIcon className="h-5 w-5" />
                                </button>
                            )}
                            {chunkIndex < chunks.length - 1 && (
                                <button
                                    onClick={nextChunk}
                                    className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-black text-white p-3 z-10 rounded-full shadow-lg"
                                >
                                    <ChevronRightIcon className="h-5 w-5" />
                                </button>
                            )}
                        </>
                    )}
                </div>
            </section>


            <ShopSidebar
                isOpen={isCartOpen}
                onClose={() => setIsCartOpen(false)}
                cart={cart}
                setCart={setCart}
                handleRemoveFromCart={handleRemoveFromCart}
            />

            <section className="mt-20 max-w-7xl mx-auto px-4">
                <div className="relative flex items-center justify-center mb-6">
                    <h2 className="text-2xl sm:text-4xl font-bold absolute left-1/2 transform -translate-x-1/2">PRODUCT LINES</h2>
                    <Link href="/products" className="ml-auto text-green-600 font-semibold hover:underline z-10">View All →</Link>
                </div>
                <ProductTabs isCartOpen={isCartOpen} setIsCartOpen={setIsCartOpen} />
            </section>

            <section className="mt-20 max-w-7xl mx-auto px-4">
                <h2 className="text-4xl font-bold mb-6">AS SEEN ON SOCIAL</h2>
                <TestimonialCarousel />
            </section>

            <section className="mt-2 max-w-7xl mx-auto px-4">
                <CategoryGrid categories={categories} />
            </section>

            <section className="mt-2 max-w-7xl mx-auto px-4 mb-20"><BrandStorySection /></section>

        </>
    );
}
