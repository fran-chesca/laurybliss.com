import React, { useEffect, useRef, useState } from "react";
import { FaSearch, FaCamera, FaGlobe, FaShoppingCart, FaUser, FaBars } from "react-icons/fa";
import { FiMenu, FiUser } from "react-icons/fi";
import { useCart } from "./CartContext.jsx";
import { Link, router, usePage } from "@inertiajs/react";
import Catnavbar from "../Catnavbar.jsx";

const countries = [
    {
        code: "CM",
        name: "Cameroon",
        flag: "https://flagcdn.com/cm.svg",
        zipExample: "PostalCode 100001",
    },
    {
        code: "FR",
        name: "France",
        flag: "https://flagcdn.com/fr.svg",
        zipExample: "PostalCode 75001",
    },
    {
        code: "US",
        name: "United States",
        flag: "https://flagcdn.com/us.svg",
        zipExample: "ZipCode 90210",
    },
];

const currencyOptions = [
    { code: 'CM', currency: 'XAF' },
    { code: 'FR', currency: 'EUR' },
    { code: 'US', currency: 'USD Dollar' },
];

// Shared NavIcons component
const NavIcons = ({
    layout,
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
}) => (
    <div className={`items-center ${layout === 'mobile' ? 'flex justify-around w-full' : 'flex gap-10'}`}>

        {/* Language/Currency */}
        <div
            className="relative"
            onMouseEnter={() => layout === 'desktop' && setShowPop(true)}
            onMouseLeave={() => layout === 'desktop' && setShowPop(false)}
            onClick={() => layout === 'mobile' && setShowPop(!showPop)}
        >
            <FaGlobe className="text-gray-600 text-lg cursor-pointer w-6 h-6" />
            {showPop && (
                <div className={`
                  fixed inset-0 bg-white z-50 overflow-y-auto
                  ${layout === 'desktop' ? 'absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[350px]' : ''}
                `}>
                    {/* Close button for mobile */}
                    {layout === 'mobile' && (
                        <button
                            onClick={() => setShowPop(false)}
                            className="absolute top-4 right-4 text-gray-600 text-2xl"
                        >
                            &times;
                        </button>
                    )}

                    <div className={`
        ${layout === 'desktop' ? 'relative p-4' : 'p-6'}
      `}>
                        {layout === 'desktop' && (
                            <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-t border-l border-gray-200 z-[-1]"></div>
                        )}

                        <p className="font-semibold text-base mb-2">Set language and currency</p>
                        <p className="text-gray-600 text-sm mb-3">Select your preferred language and currency.</p>

                        <div className="mb-4">
                            <p className="font-semibold text-base mb-2 text-start">Language</p>
                            <select className="w-full p-2 border border-gray-300 rounded text-sm text-gray-700 mb-3">
                                <option>English</option>
                                <option>Français</option>
                            </select>
                        </div>

                        <div className="mb-4">
                            <p className="font-semibold text-base mb-2 text-start">Currency</p>
                            <select className="w-full p-2 border border-gray-300 rounded text-sm text-gray-700 mb-3">
                                {currencyOptions.map(({ code, currency }) => (
                                    <option key={code}>{`${code} - ${currency}`}</option>
                                ))}
                            </select>
                        </div>

                        <button className="px-4 py-2 bg-orange-500 text-white text-lg rounded-2xl w-full font-bold">
                            Save
                        </button>
                    </div>
                </div>
            )}
        </div>
        {/* Cart */}
        <div
            className="relative"
            onMouseEnter={() => layout === 'desktop' && setIsCartHovered(true)}
            onMouseLeave={() => layout === 'desktop' && setIsCartHovered(false)}
            onClick={() => setIsCartOpen(true)}
        >
            <button className="relative">
                <FaShoppingCart className="text-gray-600 text-lg cursor-pointer w-6 h-6" />
                {productCount > 0 && (
                    <span className="absolute -top-1 -right-2 bg-red-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                        {productCount}
                    </span>
                )}
            </button>
            {isCartHovered && layout === 'desktop' && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 bg-white text-gray-700 border border-gray-200 rounded shadow-md p-3 text-sm z-20 text-center">
                    <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-t border-l border-gray-200 z-[-1]"></div>
                    <p className="font-semibold">Shopping cart</p>
                    <p className="mt-1 text-xs">
                        {productCount === 0 ? "Your cart is empty\nGo to cart" : "Click to see your shopped products"}
                    </p>
                </div>
            )}
        </div>

        {/* User Account */}
        <div ref={userRef} className="relative">
            {auth && auth.user ? (
                <button
                    onClick={() => {
                        if (layout === 'mobile') {
                            window.location.href = '/dashboard/';
                        } else {
                            setUserOpen((prev) => !prev);
                        }
                    }}
                    className="hover:text-gray-700"
                >
                    <div className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center cursor-pointer bg-green-700 transition">
                        <FiUser className="text-gray-600 text-xl" />
                    </div>
                </button>
            ) : (
                <a href="/accounts/login/" className="hover:text-gray-700">
                    <div className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center cursor-pointer bg-green-700 transition">
                        <FiUser className="text-gray-600 text-xl " />
                    </div>
                </a>
            )}
            {userOpen && auth && auth.user && layout === 'desktop' && (
                <ul className="absolute right-0 mt-2 w-48 bg-white border border-gray-300 rounded shadow-lg text-sm z-10">
                    <li>
                        <Link href="/dashboard/" className="block px-4 py-2 hover:bg-gray-100">My Dashboard</Link>
                    </li>
                    <li className="border-t">
                        <a href="/accounts/logout/" className="block px-4 py-2 hover:bg-gray-100 flex items-center">
                            <div className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center cursor-pointer bg-green-700 transition">
                                <FiUser className="text-gray-600 text-xl" />
                            </div> Logout
                        </a>
                    </li>
                </ul>
            )}
        </div>

        {/* Create account for guest */}
        {!auth?.user && layout === 'desktop' && (
            <Link href="/accounts/signup/" className="bg-orange-500 text-white px-5 py-2 rounded-full font-semibold">Create account</Link>
        )}
    </div>
);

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
    const [showCatnavbar, setShowCatnavbar] = useState(false);
    const handleMouseLeave = () => setShowCatnavbar(false);
    const [activeCategory, setActiveCategory] = useState(null);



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

    return (
        <>
            <nav className="fixed top-0 left-0 w-full z-30 flex items-center justify-around px-6 py-2 shadow-sm bg-white">
                <div className="w-full px-4">
                    <div className="max-w-10xl mx-auto flex items-center justify-between space-x-6">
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

                        <div
                            className="relative"
                            onMouseEnter={() => setShowCatnavbar(true)}
                            onMouseLeave={() => {
                                setShowCatnavbar(false);
                                setActiveCategory(null);
                            }}
                        >
                            <div className="flex items-center gap-1 px-4 cursor-pointer">
                                <FiMenu className="text-gray-500 text-lg" />
                                <span className="text-lg text-gray-700 font-bold">Products</span>
                            </div>

                            <Catnavbar
                                visible={showCatnavbar}
                                onMouseEnter={() => setShowCatnavbar(true)}
                                onMouseLeave={() => {
                                    setShowCatnavbar(false);
                                    setActiveCategory(null);
                                }}
                                activeCategory={activeCategory}
                                setActiveCategory={setActiveCategory}
                            />
                        </div>


                        {/* MIDDLE-LEFT: Search */}
                        {showStickySearch && (
                            <div className="relative w-[500px] z-10 hidden md:flex">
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

                                    <div className="px-3 border-r border-gray-300 cursor-pointer">
                                        <FaCamera className="text-gray-600" />
                                    </div>

                                    <button
                                        onClick={handleSearch}
                                        className="bg-orange-500 text-white px-5 py-2 rounded-full flex items-center gap-2"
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
                                    { label: "Shop All", href: "/products" },
                                    { label: "About", href: "/about" },
                                    { label: "Contact", href: "/contact" },
                                    { label: "Dashboard", href: "/dashboard" },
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