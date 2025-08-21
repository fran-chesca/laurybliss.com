import React, { useState, useEffect, useRef } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { useCurrency } from './CurrencyContext.jsx';
import Previewpage from "./Previewpage.jsx";
import { useMegaMenu } from "./MegaMenuContext.jsx";
import ShopToolbar from "./ShopToolbar.jsx";
import { useFilter } from "./FilterContext.jsx";
import { useCart } from "./CartContext.jsx";
import debounce from 'lodash.debounce';
import { FiMenu, FiShoppingCart, FiUser, FiX } from "react-icons/fi";
import { FaSearch, FaTimes } from "react-icons/fa";
import Catnavbar from "../Catnavbar.jsx";

const Navbar = ({ setIsCartOpen, isCartHovered, setIsCartHovered }) => {
    // Mega menu from context
    const { isMegaOpen, setMegaOpen } = useMegaMenu();
    const [activeCategory, setActiveCategory] = useState(null);

    const { url } = usePage();
    const page = usePage();
    const { activeCategories = [], categories = {} } = page.props;

    // ---- state
    const [isScrolled, setIsScrolled] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const { selectedCurrency, setSelectedCurrency, currencies } = useCurrency();

    const searchBarRef = useRef(null);

    const [mobileOpen, setMobileOpen] = useState(false);
    const [currencyOpen, setCurrencyOpen] = useState(false);
    const [userOpen, setUserOpen] = useState(false);

    const currencyRef = useRef();
    // Two refs for mobile + desktop user icon
    const userRefMobile = useRef(null);
    const userRefDesktop = useRef(null);

    const { cart } = useCart();
    const productCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    const filterContext = useFilter();
    const {
        filters = { categories: activeCategories, priceRange: [0, 1000000] },
        setFilters,
        sortOption = '',
        setSortOption,
        setLayout
    } = filterContext || {};

    // Local layout detector to replicate layout === "desktop" checks
    const [layout, setLayoutLocal] = useState(
        typeof window !== 'undefined' ? (window.innerWidth >= 768 ? 'desktop' : 'mobile') : 'desktop'
    );
    useEffect(() => {
        const onResize = () => setLayoutLocal(window.innerWidth >= 768 ? 'desktop' : 'mobile');
        if (typeof window !== 'undefined') {
            window.addEventListener('resize', onResize);
            return () => window.removeEventListener('resize', onResize);
        }
    }, []);

    const getNormalizedPath = (path) => path.replace(/\/$/, '') || '/';
    const locationPath = typeof window !== 'undefined' ? window.location.pathname : url;
    const normalizedPath = getNormalizedPath(locationPath);
    const isAlwaysWhitePage = ['/products', '/about', '/contact', '/categories'].includes(normalizedPath);
    const isHomePage = locationPath === '/';
    const isProductDetailPage = locationPath.startsWith('/products/');

    useEffect(() => {
        if (!isHomePage) return;
        const handleScroll = () => setIsScrolled(window.scrollY > 200);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [isHomePage]);

    useEffect(() => {
        const handleClickOutsideSearch = (event) => {
            if (isSearchOpen && searchBarRef.current && !searchBarRef.current.contains(event.target)) {
                setIsSearchOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutsideSearch);
        return () => document.removeEventListener('mousedown', handleClickOutsideSearch);
    }, [isSearchOpen]);

    useEffect(() => {
        document.body.style.overflow = isSearchOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [isSearchOpen]);

    useEffect(() => {
        document.body.style.overflow = isMenuOpen ? 'hidden' : '';
        return () => { document.body.style.overflow = ''; };
    }, [isMenuOpen]);

    const shouldShowWhiteNavbar = isAlwaysWhitePage || isProductDetailPage || isCurrencyOpen || isSearchOpen || (isHomePage && (isScrolled || isHovered));
    const navbarStyle = shouldShowWhiteNavbar ? 'bg-white text-black shadow-md' : 'bg-transparent text-white';
    const linkTextColor = shouldShowWhiteNavbar ? 'text-black' : 'text-white';

    const renderStars = () => '★★★★★';

    const menuRef = useRef(null);
    const toggleButtonRef = useRef(null);

    // ----------------------------
    // CLIENT AUTH SYNC
    // ----------------------------
    const [clientAuth, setClientAuth] = useState(() => page.props?.auth ?? undefined);

    useEffect(() => {
        const newAuth = page.props?.auth ?? undefined;
        setClientAuth(newAuth);
        // eslint-disable-next-line no-console
        console.log('Navbar: page.props.auth ->', newAuth);
    }, [page.props?.auth]);

    // ----------------------------
    // SINGLE document listener for outside clicks (user, currency, menu)
    // ----------------------------
    useEffect(() => {
        function handler(e) {
            const clickedInsideUser =
                (userRefMobile.current && userRefMobile.current.contains(e.target)) ||
                (userRefDesktop.current && userRefDesktop.current.contains(e.target));

            if (!clickedInsideUser) {
                setUserOpen(false);
            }

            if (currencyRef.current && !currencyRef.current.contains(e.target)) {
                setCurrencyOpen(false);
            }

            if (isMenuOpen && menuRef.current && !menuRef.current.contains(e.target) &&
                toggleButtonRef.current && !toggleButtonRef.current.contains(e.target)) {
                setIsMenuOpen(false);
            }
        }

        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, [isMenuOpen]);

    // ----------------------------
    // Handlers & search state (kept minimal here)
    // ----------------------------
    const pathname =
        typeof window !== 'undefined'
            ? window.location.pathname.replace(/\/+$/, '')
            : '/';

    const isProductDetail = /^\/products\/[^/]+$/.test(pathname);
    const isShopAllPage = pathname === '/products';

    const hideLayoutPatterns = [
        /^\/checkout$/,
        /^\/reviews\/\d+\/update\/$/,
        /^\/reviews\/\d+\/delete\/$/,
        /^\/[^/]+\/review\/$/,
        /^\/products\/\d+\/review/
    ];
    const shouldHideLayout = hideLayoutPatterns.some(rx => rx.test(pathname));

    const [showStickySearch, setShowStickySearch] = useState(false);
    const [query, setQuery] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [selected, setSelected] = useState(null);
    const [isFocused, setIsFocused] = useState(false);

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

    useEffect(() => {
        // Close currency dropdown whenever the page URL changes
        setIsCurrencyOpen(false);
    }, [url]);


    // Track products page status for real-time updates
    const [isShopPage, setIsShopPage] = useState(false);
    const isShopPageRef = useRef(false);

    useEffect(() => {
        const currentPath = typeof window !== 'undefined'
            ? window.location.pathname.replace(/\/+$/, '')
            : '/';
        const shopPage = currentPath === '/products';
        setIsShopPage(shopPage);
        isShopPageRef.current = shopPage;
    }, [url]);

    // Debounced function for updating products as user types
    const updateProductsDebounced = useRef(null);

    useEffect(() => {
        // Create debounced function
        updateProductsDebounced.current = debounce((searchQuery) => {
            if (isShopPageRef.current) {
                router.get('/products', { q: searchQuery }, {
                    preserveState: true,
                    replace: true,
                    only: ['products'] // Only update the products section
                });
            }
        }, 300);

        // Cleanup function
        return () => {
            if (updateProductsDebounced.current) {
                updateProductsDebounced.current.cancel();
            }
        };
    }, []);

    // Handle search input changes with real-time filtering
    const handleQueryChange = (e) => {
        const newQuery = e.target.value;
        setQuery(newQuery);
        setSelected(null);

        // Fetch suggestions for autocomplete
        fetchSuggestions(newQuery);

        // Update products in real-time (debounced)
        if (updateProductsDebounced.current) {
            updateProductsDebounced.current(newQuery);
        }
    };

    // Enhanced suggestion fetch with better error handling
    const fetchSuggestions = async (q) => {
        if (!q.trim()) {
            setSuggestions([]);
            return;
        }

        try {
            // Clear previous timeout
            if (searchTimeout) clearTimeout(searchTimeout);

            // Set new timeout for debouncing
            const timeoutId = setTimeout(async () => {
                try {
                    const res = await fetch(`/products/api/products/suggestions/?q=${encodeURIComponent(q)}`);
                    if (res.ok) {
                        const data = await res.json();
                        setSuggestions(data.suggestions || []);
                    } else {
                        setSuggestions([]);
                    }
                } catch (err) {
                    console.error('Suggestion fetch error:', err);
                    setSuggestions([]);
                }
            }, 200); // 200ms debounce

            setSearchTimeout(timeoutId);
        } catch (err) {
            console.error('Suggestion fetch error:', err);
            setSuggestions([]);
        }
    };

    // Clear search handler
    const handleClearSearch = () => {
        setQuery("");
        setSuggestions([]);
        setSelected(null);
        setIsFocused(false);

        // Clear search on products page
        if (isShopPageRef.current) {
            router.get("/products", {}, {
                preserveState: true,
                only: ['products']
            });
        }
    };

    // Enhanced handleSelect
    const handleSelect = (item) => {
        // Cancel pending debounced updates
        if (updateProductsDebounced.current) {
            updateProductsDebounced.current.cancel();
        }

        setQuery(item.title);
        setSelected(item);
        setIsFocused(false);

        // Navigate directly to selected product
        router.get("/products", {
            q: item.title
        }, {
            preserveState: true,
            only: ['products']
        });

        if (isMobileSearchOpen) {
            setIsMobileSearchOpen(false);
        }
    };

    const handleSearch = () => {
        // Cancel pending debounced updates
        if (updateProductsDebounced.current) {
            updateProductsDebounced.current.cancel();
        }

        if (query.trim() === '') {
            router.get("/products", {}, {
                preserveState: true,
                only: ['products']
            });
            setSuggestions([]);
        } else if (selected?.category) {
            router.get("/products", { category: selected.category });
        } else if (suggestions.length > 0) {
            router.get("/products", { category: suggestions[0].category });
        } else {
            router.get("/products", { q: query }, {
                preserveState: true,
                only: ['products']
            });
        }

        // Close mobile search if open
        if (isMobileSearchOpen) {
            setIsMobileSearchOpen(false);
        }

        // Clear focus and selection
        setIsFocused(false);
        setSelected(null);
    };

    const handleFilterChange = updated => {
        setFilters(updated);
        router.get(
            '/products',
            { category: updated.categories, min_price: updated.priceRange[0], max_price: updated.priceRange[1] },
            { preserveState: true, replace: true }
        );
    };

    // ----------------------------
    // Mega menu hover + delay logic
    // ----------------------------
    const hideMegaTimeout = useRef(null);

    const clearHideMegaTimeout = () => {
        if (hideMegaTimeout.current) {
            clearTimeout(hideMegaTimeout.current);
            hideMegaTimeout.current = null;
        }
    };

    const openMega = () => {
        clearHideMegaTimeout();
        setMegaOpen(true);
    };

    const closeMegaNow = () => {
        clearHideMegaTimeout();
        setMegaOpen(false);
    };

    const closeMegaDelayed = (delay = 180) => {
        clearHideMegaTimeout();
        hideMegaTimeout.current = setTimeout(() => {
            setMegaOpen(false);
            hideMegaTimeout.current = null;
        }, delay);
    };

    // cleanup on unmount
    useEffect(() => {
        return () => {
            clearHideMegaTimeout();
            if (updateProductsDebounced.current) {
                updateProductsDebounced.current.cancel();
            }
        };
    }, []);

    // Add new state for mobile search
    const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
    const [searchTimeout, setSearchTimeout] = useState(null); // For debouncing

    const isAdminOrStaff =
        clientAuth?.user?.is_staff ||
        clientAuth?.user?.is_superuser ||
        clientAuth?.user?.role === 'admin'; // keep role-check if you use it

    const dashboardHref = isAdminOrStaff ? '/admin/dashboard/' : '/dashboard/';

    // ----------------------------
    // Render
    // ----------------------------
    return (
        <div className="w-full fixed top-0 left-0 z-30">

            {isMobileSearchOpen && (
                <div className="fixed inset-0 bg-white z-50">
                    <div className="p-4 flex items-center border-b">
                        <button
                            onClick={() => setIsMobileSearchOpen(false)}
                            className="mr-4"
                        >
                            <FiX className="w-6 h-6" />
                        </button>
                        <div className="relative flex-1">
                            <div className="flex items-center border border-gray-300 rounded-full overflow-hidden">
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    className="w-full px-4 py-2 text-sm focus:outline-none"
                                    value={query}
                                    onChange={handleQueryChange}
                                    onFocus={() => setIsFocused(true)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") handleSearch();
                                        if (e.key === "Escape") setIsFocused(false);
                                    }}
                                    autoFocus
                                />
                                {query && (
                                    <button
                                        onClick={handleClearSearch}
                                        className="p-2 text-gray-500 hover:text-gray-700 cursor-pointer"
                                    >
                                        <FaTimes className="text-sm" />
                                    </button>
                                )}
                                <button
                                    onClick={handleSearch}
                                    className="bg-yellow-600 text-white px-4 py-2 cursor-pointer"
                                >
                                    <FaSearch />
                                </button>
                            </div>

                            {isFocused && suggestions.length > 0 && (
                                <div className="absolute left-0 right-0 mt-1 bg-white shadow-lg z-40 text-black max-h-[360px] overflow-y-auto border border-gray-300 rounded-lg">
                                    <div className="flex justify-between items-center p-2 border-b">
                                        <span className="text-xs text-gray-500">Suggestions</span>
                                        <button
                                            onClick={() => setIsFocused(false)}
                                            className="text-gray-400 hover:text-gray-600"
                                        >
                                            <FaTimes className="text-sm" />
                                        </button>
                                    </div>
                                    {suggestions.map((item, idx) => (
                                        <div
                                            key={idx}
                                            className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm flex items-center"
                                            onClick={() => handleSelect(item)}
                                        >
                                            <FaSearch className="text-gray-400 mr-2 text-xs" />
                                            <div>
                                                <span className="font-medium">{item.title}</span>
                                                <span className="text-gray-500 text-xs ml-2">({item.category})</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
            <div
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className={`p-4 flex items-center justify-between transition-all duration-500 ease-in-out ${navbarStyle}`}
            >
                <button
                    ref={toggleButtonRef}
                    onClick={() => setIsMenuOpen(prev => !prev)}
                    className={`md:hidden text-2xl focus:outline-none ${linkTextColor}`}
                    aria-label="Toggle menu"
                >
                    <FiMenu className="w-6 h-6" />
                </button>

                <div className="flex-shrink-0 md:mx-0 mx-auto">
                    <Link href="/" className="block">
                        <img src="/static/images/Fichier 11-8.png" alt="LAURYBLISS Logo" className="h-15 w-auto" />
                    </Link>
                </div>

                {/* Mobile Icons */}
                <div className="flex items-center space-x-8 md:hidden">
                    <button
                        onClick={() => setIsMobileSearchOpen(true)}
                        className="text-gray-700 hover:text-black cursor-pointer"
                    >
                        <FaSearch className="text-xl" />
                    </button>
                    <div ref={userRefMobile} className="relative">
                        {clientAuth?.user ? (
                            <button
                                onClick={() => setUserOpen(o => !o)}
                                onMouseDown={(e) => e.stopPropagation()}
                                className="hover:text-gray-700"
                            >
                                <div className="w-8 h-8 rounded-full border border-green-500 flex items-center justify-center cursor-pointer transition">
                                    <FiUser className="text-green-500 text-lg" />
                                </div>
                            </button>
                        ) : (
                            <Link href="/accounts/login/" className="hover:text-gray-700">
                                <div className="w-8 h-8 rounded-full border border-green-500 flex items-center justify-center cursor-pointer transition">
                                    <FiUser className="text-green-500 text-lg" />
                                </div>
                            </Link>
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
                    </div>
                </div>

                {/* Desktop */}
                <div className="hidden md:flex items-center justify-between flex-1">
                    {/* Products trigger + Catnavbar wrapped so hover covers both trigger & dropdown */}
                    <div
                        className="relative"
                        onMouseEnter={openMega}
                        onMouseLeave={closeMegaDelayed}
                    >
                        <Link
                            href="/products"
                            onClick={() => closeMegaNow()}
                            className={`
                                pb-1 transition-colors flex items-center gap-1 px-4 cursor-pointer
                                ${normalizedPath === '/products'
                                ? 'text-black'
                                : `${linkTextColor} hover:text-blue-400`}
                            `}
                        >
                            <FiMenu className={`text-gray-500 text-lg ${linkTextColor}`} />
                            <span className={`text-lg text-gray-700 font-bold ${linkTextColor}`}>Products</span>
                        </Link>

                        <Catnavbar
                            visible={isMegaOpen}
                            // pass the same handlers so the panel can clear the hide timeout on enter
                            onMouseEnter={openMega}
                            onMouseLeave={closeMegaDelayed}
                            activeCategory={activeCategory}
                            setActiveCategory={setActiveCategory}
                            setMegaOpen={setMegaOpen}
                            linkTextColor={linkTextColor}
                        />
                    </div>

                    {/* Search */}
                    {showStickySearch && (
                        <div className="relative w-[350px] hidden md:flex">
                            <div className="flex items-center border border-gray-300 rounded-full overflow-hidden w-full">
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    className="flex-1 px-4 py-2 text-sm focus:outline-none"
                                    value={query}
                                    onChange={handleQueryChange}
                                    onFocus={() => {
                                        setIsFocused(true);
                                        setIsSearchOpen(true);
                                        if (query.length > 0) fetchSuggestions(query);
                                    }}
                                    onBlur={() => setTimeout(() => {
                                        setIsFocused(false);
                                        setIsSearchOpen(false);
                                    }, 200)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") handleSearch();
                                        if (e.key === "Escape") {
                                            setIsFocused(false);
                                            setSuggestions([]);
                                        }
                                    }}
                                />
                                {query && (
                                    <button
                                        onClick={handleClearSearch}
                                        className="p-2 text-gray-500 hover:text-gray-700 cursor-pointer"
                                    >
                                        <FaTimes className="text-sm" />
                                    </button>
                                )}
                                <button
                                    onClick={handleSearch}
                                    className="bg-yellow-600 text-white px-5 py-2 flex items-center gap-2 cursor-pointer"
                                >
                                    <FaSearch />
                                    <span className="hidden sm:inline">Search</span>
                                </button>
                            </div>

                            {/* SUGGESTIONS DROPDOWN */}
                            {isFocused && suggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-1 bg-white shadow-lg z-40 text-black max-h-[360px] overflow-y-auto border border-gray-300 rounded-lg">
                                    <div className="flex justify-between items-center p-2 border-b">
                                        <span className="text-xs text-gray-500">Suggestions</span>
                                        <button
                                            onClick={() => setIsFocused(false)}
                                            className="text-gray-400 hover:text-gray-600"
                                        >
                                            <FaTimes className="text-sm" />
                                        </button>
                                    </div>
                                    {suggestions.map((item, idx) => (
                                        <div
                                            key={idx}
                                            className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm flex items-center"
                                            onMouseDown={() => handleSelect(item)}
                                        >
                                            <FaSearch className="text-gray-400 mr-2 text-xs" />
                                            <div>
                                                <span className="font-medium">{item.title}</span>
                                                <span className="text-gray-500 text-xs ml-2">({item.category})</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Links */}
                    <div className="hidden md:flex flex-grow justify-center">
                        <ul className="flex space-x-6 text-gray-700">
                            {[
                                { label: "Shop", href: "/products" },
                                { label: "About", href: "/about" },
                                { label: "Contact", href: "/contact" },
                            ].map((link, idx) => (
                                <li key={idx}>
                                    <Link href={link.href} className={`relative group text-lg text-gray-700 hover:text-green-700 transition-colors duration-300 ${linkTextColor}`}>
                                        {link.label}
                                        <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-green-700 transition-all duration-300 group-hover:w-full"></span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Desktop icons */}
                    <div className="flex ms-auto items-center space-x-8">
                        <div className="relative" ref={currencyRef}>
                            <button onClick={() => setIsCurrencyOpen(!isCurrencyOpen)} className={`flex items-center hover:opacity-70 cursor-pointer ${linkTextColor}`}>
                                <img src={selectedCurrency.icon} alt={selectedCurrency.country} className="w-4 h-4 mr-2 object-cover" />
                                <span>{selectedCurrency.code} {selectedCurrency.symbol}</span>
                                <i className="fas fa-chevron-down ml-1" />
                            </button>
                            {isCurrencyOpen && (
                                <div className="absolute right-0 mt-2 w-68 bg-white shadow-lg z-40 text-black max-h-[360px] overflow-y-auto border border-gray-300">
                                    {currencies.map(currency => (
                                        <button key={currency.code} className="flex items-center w-full px-3 py-2 hover:bg-gray-100 cursor-pointer"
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

                        <div ref={userRefDesktop} className="relative">
                            {clientAuth?.user ? (
                                <button
                                    onClick={() => setUserOpen(o => !o)}
                                    onMouseDown={(e) => e.stopPropagation()}
                                    className="hover:text-gray-700"
                                >
                                    <div className="w-10 h-10 rounded-full border border-green-500 flex items-center justify-center cursor-pointer transition">
                                        <FiUser className="text-green-500 text-xl" />
                                    </div>
                                </button>
                            ) : (
                                <Link href="/accounts/login/" className="hover:text-gray-700">
                                    <div className="w-10 h-10 rounded-full border border-green-500 flex items-center justify-center cursor-pointer transition">
                                        <FiUser className="text-green-500 text-xl" />
                                    </div>
                                </Link>
                            )}

                            {userOpen && clientAuth?.user && (
                                <ul className="absolute right-2 mt-2 w-48 bg-white shadow-lg z-40 text-black max-h-[360px] overflow-y-auto border border-gray-300">
                                    <li>
                                        <Link href={dashboardHref} className="block px-4 py-2 hover:bg-gray-100">
                                            My Dashboard
                                        </Link>
                                    </li>
                                    <li className="border-t border-gray-300">
                                        <Link
                                            href="/accounts/logout/"
                                            className="block px-4 py-2 hover:bg-gray-100 flex items-center"
                                        >
                                            <div className="w-8 h-8 rounded-full border border-green-500 flex items-center justify-center cursor-pointer transition">
                                                <FiUser className="text-green-500 text-xl space-x-2" />
                                            </div>
                                            Logout
                                        </Link>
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
                        </div>
                    </div>

                </div>
            </div>

            {/* Mobile Sidebar */}
            {isMenuOpen && (
                <>
                    <div className="fixed inset-0 bg-black/25 bg-opacity-50 z-40 md:hidden" onClick={() => setIsMenuOpen(false)} />
                    <div ref={menuRef} className="fixed top-0 left-0 h-full w-64 bg-white shadow-lg z-50 transform transition-transform duration-300 ease-in-out md:hidden">
                        <div className="p-4 flex justify-between items-center border-b border-gray-200">
                            <h2 className="text-xl font-bold">Menu</h2>
                            <button onClick={() => setIsMenuOpen(false)} className="text-gray-500 hover:text-gray-700">
                                <FiX className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="p-4 flex flex-col space-y-4">
                            <Link href="/" className="p-3 hover:bg-gray-100 rounded-md text-gray-700 font-medium" onClick={() => setIsMenuOpen(false)}>Home</Link>
                            <Link href="/products" className="p-3 hover:bg-gray-100 rounded-md text-gray-700 font-medium" onClick={() => setIsMenuOpen(false)}>SHOP</Link>
                            <Link href="/story" className="p-3 hover:bg-gray-100 rounded-md text-gray-700 font-medium" onClick={() => setIsMenuOpen(false)}>About</Link>
                            <Link href="/contact" className="p-3 hover:bg-gray-100 rounded-md text-gray-700 font-medium" onClick={() => setIsMenuOpen(false)}>Contact</Link>
                        </div>
                    </div>
                </>
            )}

            {/* Toolbar */}
            {!shouldHideLayout && isShopAllPage && !isMegaOpen && filterContext && !isProductDetail && (
                <div className="fixed top-[78px] w-full z-30 border-t border-b border-gray-300">
                    <ShopToolbar
                        sortOption={sortOption}
                        onSortChange={(value) => setSortOption(value)} // <-- handle function here
                        onFilterChange={handleFilterChange}
                        onLayoutChange={setLayout}
                        categories={categories}
                        activeCategories={filters.categories}
                    />
                </div>
            )}
        </div>
    );
};

export default Navbar;