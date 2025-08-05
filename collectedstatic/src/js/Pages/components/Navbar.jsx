import React, { useEffect, useRef, useState } from "react";
import { FaSearch, FaCamera, FaGlobe, FaShoppingCart, FaUser, FaBars } from "react-icons/fa";
import {FiGlobe, FiMenu, FiShoppingCart, FiUser} from "react-icons/fi";
import { useCart } from "./CartContext.jsx";
import { Link, router, usePage } from "@inertiajs/react";
import {useCurrency} from "./CurrencyContext.jsx";
import ShopToolbar from "./ShopToolbar.jsx";
import {useMegaMenu} from "./MegaMenuContext.jsx";
import {useFilter} from "./FilterContext.jsx";
import Previewpage from "./Previewpage.jsx";

const countries = [
    {
        code: "CM",
        flag: "https://flagcdn.com/cm.svg",
        zipExample: "PostalCode 100001",
    },
    {
        code: "FR",
        flag: "https://flagcdn.com/fr.svg",
        zipExample: "PostalCode 75001",
    },
    {
        code: "US",
        flag: "https://flagcdn.com/us.svg",
        zipExample: "ZipCode 90210",
    },
];

const currencyOptions = [
    { code: 'CM', currency: 'XAF' },
    { code: 'FR', currency: 'EUR' },
    { code: 'US', currency: 'USD Dollar' },
];


const NavIcons = ({
                      layout,
                      isCartHovered,
                      setIsCartHovered,
                      productCount,
                      setIsCartOpen,
                      auth,
                      userOpen,
                      setUserOpen,
                      userRef,
                  }) => {

    const { selectedCurrency, setSelectedCurrency, currencies } = useCurrency();


    const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);

    const [mobileOpen, setMobileOpen]     = useState(false);
    const [currencyOpen, setCurrencyOpen] = useState(false);

    const currencyRef = useRef();

    useEffect(() => {
        function handler(e) {
            if (currencyRef.current && !currencyRef.current.contains(e.target)) {
                setCurrencyOpen(false);
            }
            if (userRef.current && !userRef.current.contains(e.target)) {
                setUserOpen(false);
            }
        }
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    return (
        <div className={`items-center ${layout === "mobile" ? "flex justify-around w-full" : "flex gap-6"}`}>
            <div className="flex ms-auto items-center space-x-8">
                {/* Currency Picker */}
                <div className="relative"  ref={currencyRef}>
                    <button onClick={() => setIsCurrencyOpen(!isCurrencyOpen)} className="flex items-center hover:opacity-70">
                        <img src={selectedCurrency.icon} alt={selectedCurrency.country} className="w-4 h-4 mr-2 object-cover" />
                        <span>{selectedCurrency.code} {selectedCurrency.symbol}</span>
                        <i className="fas fa-chevron-down ml-1"></i>
                    </button>
                    {isCurrencyOpen && (
                        <div className="absolute right-0 mt-2 w-68 bg-white shadow-lg z-60 text-black max-h-[360px] overflow-y-auto border border-gray-300">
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

                {/* Cart */}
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

                {/* User Account */}
                <div ref={userRef} className="relative">
                    {auth?.user ? (
                        <button
                            onClick={() => {
                                if (layout === 'mobile') {
                                    router.visit('/dashboard/');
                                } else {
                                    setUserOpen(prev => !prev);
                                }
                            }}
                            className="hover:text-gray-700"
                        >
                            <img
                                src={`https://i.pravatar.cc/40?u=${auth.user.username}`}
                                alt={auth.user.username}
                                className="w-10 h-10 rounded-full border border-gray-300 bg-white object-cover"
                            />
                        </button>
                    ) : (
                        <a href="/accounts/login/" className="hover:text-gray-700">
                            <div className="w-10 h-10 rounded-full border border-green-500 flex items-center justify-center cursor-pointer transition">
                                <FiUser className="text-green-500 text-xl" />
                            </div>
                        </a>
                    )}

                    {userOpen && auth?.user && layout === 'desktop' && (
                        <ul className="absolute right-0 mt-2 w-48 bg-white border border-gray-300 rounded shadow-lg text-sm z-10">
                            <li>
                                <Link href="/dashboard/" className="block px-4 py-2 hover:bg-gray-100">My Dashboard</Link>
                            </li>
                            <li className="border-t">
                                <a href="/accounts/logout/" className="block px-4 py-2 hover:bg-gray-100 text-red-500">Logout</a>
                            </li>
                        </ul>
                    )}
                </div>

                {/* Create account for guest */}
                {!auth?.user && layout === 'desktop' && (
                    <a href="/accounts/signup/" className="bg-yellow-500 text-white px-5 py-2 rounded-full font-semibold">Create account</a>
                )}
            </div>
        </div>
    );
};


const Navbar = ({ setIsCartOpen, auth }) => {
    const [showPopup, setShowPopup] = useState(false);
    const [showPop, setShowPop] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState(countries[0]);
    const [zipPlaceholder, setZipPlaceholder] = useState(countries[0].zipExample);
    const [tempSelectedCountry, setTempSelectedCountry] = useState(countries[0]);
    const [tempZipPlaceholder, setTempZipPlaceholder] = useState(countries[0].zipExample);
    const [tempZipCode, setTempZipCode] = useState("");
    const [savedZipCode, setSavedZipCode] = useState("");
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const { cart } = useCart();
    const productCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const [isCartHovered, setIsCartHovered] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [showStickySearch, setShowStickySearch] = useState(false);
    const [query, setQuery] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [selected, setSelected] = useState(null);
    const [isFocused, setIsFocused] = useState(false);
    const debounceRef = useRef(null);
    const { url } = usePage();
    const userRef = useRef(null);
    const [userOpen, setUserOpen] = useState(false);

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
                    );
                    const data = await response.json();
                    const userCountryCode = data.address.country_code.toUpperCase();
                    const userPostalCode = data.address.postcode;
                    const matchedCountry = countries.find((c) => c.code === userCountryCode);

                    if (matchedCountry) {
                        setSelectedCountry(matchedCountry);
                        setZipPlaceholder(userPostalCode || matchedCountry.zipExample);
                        setSavedZipCode(userPostalCode || "");
                        setTempSelectedCountry(matchedCountry);
                        setTempZipPlaceholder(userPostalCode || matchedCountry.zipExample);
                    }
                } catch (error) {
                    console.error("Geolocation lookup failed:", error);
                }
            });
        }
    }, []);


    const handleClickOutside = (e) => {
        if (userRef.current && !userRef.current.contains(e.target)) {
            setUserOpen(false);
        }
    };

    useEffect(() => {
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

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
    }, [query]);

    const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

    const page = usePage();
    const isProductDetailPage = page.url.startsWith('/products/');
    const { activeCategories = [], categories = {} } = usePage().props;
    const filterContext = useFilter();

    // Safely destructure with defaults
    const {
        filters = { categories: activeCategories, priceRange: [0, 1000000] },
        setFilters,
        sortOption = '',
        setSortOption,
        setLayout
    } = filterContext || {};
    //2) Handlers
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

    const hideLayoutPatterns = [/^\/checkout$/, /^\/products\/\d+\/review/];
    const shouldHideLayout = hideLayoutPatterns.some(rx => rx.test(pathname));

    const { isMegaOpen } = useMegaMenu();


    // Prepare props for NavIcons
    const navIconsProps = {
        selectedCountry,
        savedZipCode,
        showPopup,
        setShowPopup,
        isDropdownOpen,
        setIsDropdownOpen,
        countries,
        tempSelectedCountry,
        tempZipCode,
        setTempZipCode,
        tempZipPlaceholder,
        showPop,
        setShowPop,
        currencyOptions,
        isCartHovered,
        setIsCartHovered,
        productCount,
        setIsCartOpen,
        auth,
        userOpen,
        setUserOpen,
        userRef,
    };
    const [isHovered, setIsHovered] = useState(false);

    return (
        <>
            <nav className="fixed top-0 left-0 w-full z-30 flex items-center justify-around px-6 py-2 shadow-sm bg-white">
                <div className="w-full px-4">
                    <div className="w-full mx-auto flex items-center justify-between space-x-6">
                        {/* LEFT: Logo */}
                        <div className="flex-shrink-0">
                            <a href="/" className="block">
                                <img
                                    src="/static/images/Fichier 11-8.png"
                                    alt="LAURYBLISS Logo"
                                    className="h-15 w-auto"
                                />
                            </a>
                        </div>

                        <div className="relative">
                            {/* Products Menu Trigger */}
                            <div
                                className="flex items-center gap-1 px-4 cursor-pointer"
                                onMouseEnter={() => setIsHovered(true)}
                                onMouseLeave={() => setIsHovered(false)}
                            >
                                <FiMenu className="text-gray-500 text-lg" />
                                <span className="text-lg text-gray-700 font-bold">Products</span>
                            </div>

                            {/* Preview Popup */}
                            {isHovered && (
                                <div className="absolute left-0 top-full mt-6 w-screen max-w-5xl bg-white rounded-lg border border-gray-200 z-20 overflow-hidden">
                                    <div className="p-4">
                                        <Previewpage/>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* MIDDLE-LEFT: Search */}
                        {showStickySearch && (
                            <div className="relative w-[350px] z-10 hidden md:flex">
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
                                        className="bg-yellow-500 text-white px-5 py-2 rounded-full flex items-center gap-2"
                                    >
                                        <FaSearch />
                                        Search
                                    </button>
                                </div>

                                {isFocused && suggestions.length > 0 && (
                                    <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded-md mt-1 max-h-60 overflow-y-auto shadow-lg z-10">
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

                        {/* MIDDLE-RIGHT: Nav Links */}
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
                                            className="relative group text-lg text-gray-700 hover:text-green-900 transition-colors duration-300"
                                        >
                                            {link.label}
                                            <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-green-900 transition-all duration-300 group-hover:w-full"></span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>


                        {/* RIGHT: Icons */}
                        <div className="hidden md:flex items-center">
                            <NavIcons layout="desktop" {...navIconsProps} />
                        </div>
                    </div>
                </div>

            </nav>

            {/* Conditional ShopToolbar */}
            {!shouldHideLayout && isShopAllPage && !isMegaOpen && filterContext && !isProductDetail && (
                <div className="fixed top-[76px] w-full z-30 border-t border-b border-gray-300">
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

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="lg:hidden fixed top-16 left-0 right-0 bg-white shadow z-20 px-6 py-4">
                    <ul className="space-y-4 text-gray-700">
                        <li><a href="/products" className="block">shopAll</a></li>
                        <li><a href="/about" className="block">About</a></li>
                        <li><a href="/contact" className="block">Contact</a></li>
                    </ul>
                </div>
            )}

            {/* Bottom Mobile Nav */}
            <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-300 py-2 md:hidden">
                <NavIcons layout="mobile" {...navIconsProps} />
            </div>
        </>
    );
};

export default Navbar;