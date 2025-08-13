import React, {useState, useEffect, useRef, useMemo, useCallback} from 'react';
import {Link, router, usePage} from '@inertiajs/react';
import { useCurrency } from './CurrencyContext.jsx';
import Previewpage from "./Previewpage.jsx";
import {useMegaMenu} from "./MegaMenuContext.jsx";
import ShopToolbar from "./ShopToolbar.jsx";
import {useFilter} from "./FilterContext.jsx";
import {useCart} from "./CartContext.jsx";
import debounce from 'lodash.debounce';
import {FiMenu, FiShoppingCart, FiUser, FiX} from "react-icons/fi";
import {FaSearch} from "react-icons/fa";

const Navbar = ({ setIsCartOpen, auth, isCartHovered, setIsCartHovered, }) => {
    const { isMegaOpen } = useMegaMenu();
    const { url } = usePage();
    const { activeCategories = [], categories = {} } = usePage().props;
    const [products, setProducts] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const { selectedCurrency, setSelectedCurrency, currencies } = useCurrency();

    const [searchQuery, setSearchQuery] = useState('');
    const searchBarRef = useRef(null);

    const [mobileOpen, setMobileOpen]     = useState(false);
    const [currencyOpen, setCurrencyOpen] = useState(false);
    const [userOpen, setUserOpen]         = useState(false);

    const currencyRef = useRef();
    const userRef     = useRef(null);

    const { cart } = useCart();

    const productCount = cart.reduce((sum, item) => sum + item.quantity, 0);


    const filterContext = useFilter();

    // Safely destructure with defaults
    const {
        filters = { categories: activeCategories, priceRange: [0, 1000000] },
        setFilters,
        sortOption = '',
        setSortOption,
        setLayout
    } = filterContext || {};

    const highlightMatch = (text, query) => {
        if (!query) return text;
        const regex = new RegExp(`(${query})`, 'gi');
        return text.split(regex).map((part, i) =>
            regex.test(part) ? <span key={i} className="bg-yellow-200 font-semibold">{part}</span> : part
        );
    };

    const getNormalizedPath = (path) => path.replace(/\/$/, '') || '/';

    const locationPath = typeof window !== 'undefined' ? window.location.pathname : url;
    const normalizedPath = getNormalizedPath(locationPath);
    const isAlwaysWhitePage = ['/products', '/about', '/contact'].includes(normalizedPath);

    const isHomePage = locationPath === '/';
    const isProductDetailPage = locationPath.startsWith('/products/');


    useEffect(() => {
        if (!isHomePage) return;
        const handleScroll = () => setIsScrolled(window.scrollY > 200);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [isHomePage]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (isSearchOpen && searchBarRef.current && !searchBarRef.current.contains(event.target)) {
                setIsSearchOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isSearchOpen]);

    useEffect(() => {
        document.body.style.overflow = isSearchOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [isSearchOpen]);

    useEffect(() => {
        // Prevent body scrolling when mobile menu is open
        document.body.style.overflow = isMenuOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [isMenuOpen]);

    const shouldShowWhiteNavbar = isAlwaysWhitePage || isProductDetailPage || isCurrencyOpen || isSearchOpen || (isHomePage && (isScrolled || isHovered));
    const navbarStyle = shouldShowWhiteNavbar ? 'bg-white text-black shadow-md' : 'bg-transparent text-white';
    const linkTextColor = shouldShowWhiteNavbar ? 'text-black' : 'text-white';

    const renderStars = () => '★★★★★';

    const menuRef = useRef(null);
    const toggleButtonRef = useRef(null);


    useEffect(() => {
        function handler(e) {
            if (currencyRef.current && !currencyRef.current.contains(e.target)) {
                setCurrencyOpen(false);
            }
            if (userRef.current && !userRef.current.contains(e.target)) {
                setUserOpen(false);
            }
            if (isMenuOpen && menuRef.current && !menuRef.current.contains(e.target) &&
                toggleButtonRef.current && !toggleButtonRef.current.contains(e.target)) {
                setIsMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, [isMenuOpen]);

    // 2) Handlers
    const handleSortChange = e => setSortOption(e.target.value);
    const handleFilterChange = updated => {
        setFilters(updated);
        router.get(
            '/products',
            { category: updated.categories, min_price: updated.priceRange[0], max_price: updated.priceRange[1] },
            { preserveState: true, replace: true }
        );
    };

    // 3) Toolbar & sidebar visibility
    const pathname =
        typeof window !== 'undefined'
            ? window.location.pathname.replace(/\/+$/, '')
            : '/';

    // Use these after pathname is defined
    const isProductDetail = /^\/products\/[^/]+$/.test(pathname); // e.g., /products/shoe-123
    const isShopAllPage = pathname === '/products';

    const hideLayoutPatterns = [
        /^\/checkout$/,
        /^\/reviews\/\d+\/update\/$/,  // matches /reviews/<review_id>/update/
        /^\/reviews\/\d+\/delete\/$/,  // matches /reviews/<review_id>/delete/
        /^\/[^/]+\/review\/$/,         // matches /<slug>/review/
        /^\/products\/\d+\/review/  // keeps your existing product review pattern
    ];
    const shouldHideLayout = hideLayoutPatterns.some(rx => rx.test(pathname));

    const [showStickySearch, setShowStickySearch] = useState(false);
    const [query, setQuery] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [selected, setSelected] = useState(null);
    const [isFocused, setIsFocused] = useState(false);
    const debounceRef = useRef(null);

    useEffect(() => {
        if (url === '/') {
            const handleScroll = () => {
                setShowStickySearch(window.scrollY > 300);
            };
            setShowStickySearch(window.scrollY > 300);
            window.addEventListener("scroll", handleScroll);
            return () => window.removeEventListener("scroll", handleScroll);
        } else {
            setShowStickySearch(true);
        }
    }, [url]);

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
            }
        } catch (err) {
            console.error('Suggestion fetch error:', err);
        }
    };

    useEffect(() => {
        const debounce = setTimeout(() => fetchSuggestions(query), 200);
        return () => clearTimeout(debounce);
    }, [query])

    return (
        <div className="w-full fixed top-0 left-0 z-30">
            {/* Navbar */}
            <div
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className={`p-4 flex items-center justify-between transition-all duration-500 ease-in-out ${navbarStyle}`}
            >
                {/* Mobile Menu Toggle (Left) */}
                <button
                    ref={toggleButtonRef}
                    onClick={() => setIsMenuOpen(prev => !prev)}
                    className={`md:hidden text-2xl focus:outline-none ${linkTextColor}`}
                    aria-label="Toggle menu"
                >
                    <FiMenu className="w-6 h-6" />
                </button>

                {/* Logo (Center on mobile) */}
                <div className="flex-shrink-0 md:mx-0 mx-auto">
                    <a href="/" className="block">
                        <img
                            src="/static/images/Fichier 11-8.png"
                            alt="LAURYBLISS Logo"
                            className="h-15 w-auto"
                        />
                    </a>
                </div>

                {/* Mobile Icons (Right) */}
                <div className="flex items-center space-x-8 md:hidden">
                    {/* User Icon */}
                    <div ref={userRef} className="relative">
                        {auth && auth.user ? (
                            <button
                                onClick={() => setUserOpen(o => !o)}
                                className="hover:text-gray-700"
                            >
                                <div className="w-8 h-8 rounded-full border border-green-500 flex items-center justify-center cursor-pointer transition">
                                    <FiUser className="text-green-500 text-lg" />
                                </div>
                            </button>
                        ) : (
                            <a href="/accounts/login/" className="hover:text-gray-700">
                                <div className="w-8 h-8 rounded-full border border-green-500 flex items-center justify-center cursor-pointer transition">
                                    <FiUser className="text-green-500 text-lg" />
                                </div>
                            </a>
                        )}
                    </div>

                    {/* Cart Icon */}
                    <div
                        className="relative"
                        onMouseEnter={() => layout === "desktop" && setIsCartHovered(true)}
                        onMouseLeave={() => layout === "desktop" && setIsCartHovered(false)}
                        onClick={() => setIsCartOpen(true)}
                    >
                        <button className="relative">
                            <FiShoppingCart className="text-green-500 text-xl cursor-pointer w-6 h-6" />
                            {productCount > 0 && (
                                <span className="absolute -top-1 -right-2 bg-red-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                                    {productCount}
                                </span>
                            )}
                        </button>
                        {isCartHovered && layout === "desktop" && (
                            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 bg-white text-gray-700 border border-gray-200 rounded shadow-md p-3 text-sm z-20 text-center">
                                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-t border-l border-gray-200 z-[-1]" />
                                <p className="font-semibold">Shopping cart</p>
                                <p className="mt-1 text-xs">
                                    {productCount === 0
                                        ? "Your cart is empty\nGo to cart"
                                        : "Click to see your shopped products"}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Desktop Content */}
                <div className="hidden md:flex items-center justify-between flex-1">
                    <Previewpage linkTextColor={linkTextColor} />

                    {/* MIDDLE-LEFT: Search */}
                    {showStickySearch && (
                        <div className="relative w-[350px] hidden md:flex">
                            <div className="flex items-center border border-gray-300 rounded-full overflow-hidden w-full">

                                <input
                                    type="text"
                                    placeholder="lululemon sets women"
                                    className="flex-1 px-4 py-2 text-sm focus:outline-none"
                                    value={query}
                                    onChange={(e) => {
                                        setQuery(e.target.value);
                                        setSelected(null);
                                        fetchSuggestions(e.target.value);
                                    }}
                                    onFocus={() => {
                                        setIsFocused(true);
                                        if (query.length > 0) {
                                            fetchSuggestions(query);
                                        }
                                    }}
                                    onBlur={() => setTimeout(() => setIsFocused(false), 200)}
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

                            {isFocused && suggestions.length > 0 && (
                                <div className="absolute right-2 mt-2 w-68 bg-white shadow-lg z-40 text-black max-h-[360px] overflow-y-auto border border-gray-300">
                                    {suggestions.map((item, idx) => (
                                        <div
                                            key={idx}
                                            className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                            onMouseDown={() => handleSelect(item)}
                                        >
                                            <span className="font-medium">{item.title}</span>
                                            <span className="text-gray-500 text-xs ml-2">({item.category})</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Desktop Nav Links */}
                    <div className="hidden md:flex flex-grow justify-center">
                        <ul className="flex space-x-6 text-gray-700">
                            {[
                                { label: "Shop", href: "/products" },
                                { label: "About", href: "/about" },
                                { label: "Contact", href: "/contact" },
                            ].map((link, idx) => (
                                <li key={idx}>
                                    <a
                                        href={link.href}
                                        className={`relative group text-lg text-gray-700 hover:text-green-700 transition-colors duration-300 ${linkTextColor}`}
                                    >
                                        {link.label}
                                        <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-green-700 transition-all duration-300 group-hover:w-full"></span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Desktop Icons */}
                    <div className="flex ms-auto items-center space-x-8">
                        <div className="relative"  ref={currencyRef}>
                            <button onClick={() => setIsCurrencyOpen(!isCurrencyOpen)} className={`flex items-center hover:opacity-70 ${linkTextColor}`}>
                                <img src={selectedCurrency.icon} alt={selectedCurrency.country} className="w-4 h-4 mr-2 object-cover" />
                                <span>{selectedCurrency.code} {selectedCurrency.symbol}</span>
                                <i className="fas fa-chevron-down ml-1"></i>
                            </button>
                            {isCurrencyOpen && (
                                <div className="absolute right-0 mt-2 w-68 bg-white shadow-lg z-40 text-black max-h-[360px] overflow-y-auto border border-gray-300">
                                    {currencies.map(currency => (
                                        <button key={currency.code} className="flex items-center w-full px-3 py-2 hover:bg-gray-100"
                                                onClick={() => {
                                                    setSelectedCurrency(currency);
                                                    setIsCurrencyOpen(false);
                                                }}>
                                            <img src={currency.icon} alt={currency.country} className="w-5 h-5 mr-3 object-cover" />
                                            <span className="flex-1 text-left">
                                                <span className="text-gray-600"> {currency.code} {currency.symbol}</span>
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div ref={userRef} className="relative">
                            {auth && auth.user ? (
                                <button
                                    onClick={() => setUserOpen(o => !o)}
                                    className="hover:text-gray-700"
                                >
                                    <div className="w-10 h-10 rounded-full border border-green-500 flex items-center justify-center cursor-pointer transition">
                                        <FiUser className="text-green-500 text-xl" />
                                    </div>
                                </button>
                            ) : (
                                <a href="/accounts/login/" className="hover:text-gray-700">
                                    <div className="w-10 h-10 rounded-full border border-green-500 flex items-center justify-center cursor-pointer transition">
                                        <FiUser className="text-green-500 text-xl" />
                                    </div>
                                </a>
                            )}

                            {userOpen && auth && auth.user && (
                                <ul className="absolute right-0 mt-2 w-48 bg-white border rounded shadow-lg text-sm">
                                    <li>
                                        <Link
                                            href="/dashboard/"
                                            className="block px-4 py-2 hover:bg-gray-100"
                                        >
                                            My Dashboard
                                        </Link>
                                    </li>
                                    <li className="border-t">
                                        <a
                                            href="/accounts/logout/"
                                            className="block px-4 py-2 hover:bg-gray-100 flex items-center"
                                        >
                                            <div className="w-10 h-10 rounded-full border border-green-500 flex items-center justify-center cursor-pointer transition">
                                                <FiUser className="text-green-500 text-xl" />
                                            </div> Logout
                                        </a>
                                    </li>
                                </ul>
                            )}
                        </div>

                        <div
                            className="relative"
                            onMouseEnter={() => layout === "desktop" && setIsCartHovered(true)}
                            onMouseLeave={() => layout === "desktop" && setIsCartHovered(false)}
                            onClick={() => setIsCartOpen(true)}
                        >
                            <button className="relative">
                                <FiShoppingCart className="text-green-500 text-xl cursor-pointer w-6 h-6" />
                                {productCount > 0 && (
                                    <span className="absolute -top-1 -right-2 bg-red-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                                        {productCount}
                                    </span>
                                )}
                            </button>
                            {isCartHovered && layout === "desktop" && (
                                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 bg-white text-gray-700 border border-gray-200 rounded shadow-md p-3 text-sm z-20 text-center">
                                    <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-t border-l border-gray-200 z-[-1]" />
                                    <p className="font-semibold">Shopping cart</p>
                                    <p className="mt-1 text-xs">
                                        {productCount === 0
                                            ? "Your cart is empty\nGo to cart"
                                            : "Click to see your shopped products"}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Sidebar Menu */}
            {isMenuOpen && (
                <>
                    {/* Overlay */}
                    <div className="fixed inset-0 bg-black/25 bg-opacity-50 z-40 md:hidden" onClick={() => setIsMenuOpen(false)}></div>

                    {/* Sidebar */}
                    <div ref={menuRef} className="fixed top-0 left-0 h-full w-64 bg-white shadow-lg z-50 transform transition-transform duration-300 ease-in-out md:hidden">
                        <div className="p-4 flex justify-between items-center border-b border-gray-200">
                            <h2 className="text-xl font-bold">Menu</h2>
                            <button
                                onClick={() => setIsMenuOpen(false)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                <FiX className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="p-4 flex flex-col space-y-4">
                            <Link
                                href="/"
                                className="p-3 hover:bg-gray-100 rounded-md text-gray-700 font-medium"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Home
                            </Link>
                            <Link
                                href="/products"
                                className="p-3 hover:bg-gray-100 rounded-md text-gray-700 font-medium"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                SHOP
                            </Link>
                            <Link
                                href="/story"
                                className="p-3 hover:bg-gray-100 rounded-md text-gray-700 font-medium"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                About
                            </Link>
                            <Link
                                href="/contact"
                                className="p-3 hover:bg-gray-100 rounded-md text-gray-700 font-medium"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Contact
                            </Link>
                        </div>
                    </div>
                </>
            )}

            {/* Toolbar */}
            {!shouldHideLayout && isShopAllPage && !isMegaOpen && filterContext && !isProductDetail && (
                <div className="fixed top-[78px] w-full z-30 border-t border-b border-gray-300">
                    <ShopToolbar
                        sortOption={sortOption}
                        onSortChange={handleSortChange}
                        onFilterChange={handleFilterChange}
                        onLayoutChange={setLayout}
                        categories={categories} // Make sure this is passed from parent
                        activeCategories={filters.categories}
                    />
                </div>
            )}
        </div>
    );
};

export default Navbar;