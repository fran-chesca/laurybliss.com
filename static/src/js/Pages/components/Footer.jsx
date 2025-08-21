import React, { useState, useRef, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';

const Footer = () => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);

    const toggle = () => setIsOpen(v => !v);

    // Close on outside click
    useEffect(() => {
        function onDocClick(e) {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        }
        function onKey(e) {
            if (e.key === 'Escape') setIsOpen(false);
        }
        document.addEventListener('mousedown', onDocClick);
        document.addEventListener('touchstart', onDocClick);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onDocClick);
            document.removeEventListener('touchstart', onDocClick);
            document.removeEventListener('keydown', onKey);
        };
    }, []);

    return (
        <footer className="bg-gray-100 py-10 px-5 border-t">
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                    {/* Newsletter Section */}
                    <div>
                        <h3 className="text-lg font-bold mb-4">Stay In Touch With LAURYBLISS♥</h3>
                        <p className="text-gray-600 mb-5">
                            Stay in the loop and be the first to get exclusive discounts, new product updates, and more—let's be besties!
                        </p>
                        <div className="flex flex-col">
                            <input type="email" placeholder="E-mail" className="border p-2 mb-2" />
                            <button className="bg-black text-green-600 p-2 text-center cursor-pointer">SUBSCRIBE</button>
                        </div>
                    </div>

                    {/* Company Links */}
                    <div className="sm:ml-10">
                        <h3 className="text-lg font-bold mb-4">COMPANY</h3>
                        <ul>
                            <li className="mb-2"><a href="/about" className="text-gray-600 hover:text-gray-800">About Us</a></li>
                            <li className="mb-2"><a href="/contact" className="text-gray-600 hover:text-gray-800">Contact Us</a></li>
                        </ul>
                    </div>

                    {/* Shop Links */}
                    <div>
                        <h3 className="text-lg font-bold mb-4">SHOP</h3>
                        <ul>
                            <li className="mb-2"><a href="/products" className="text-gray-600 hover:text-gray-800">Products</a></li>
                            <li className="mb-2">
                                <a href="/products?sort=best-selling" className="text-gray-600 hover:text-gray-800">Bestsellers</a>
                            </li>
                            <li className="mb-2"><a href="/categories" className="text-gray-600 hover:text-gray-800">By Category</a></li>
                        </ul>
                    </div>

                    {/* Customer Care Links */}
                    <div>
                        <h3 className="text-lg font-bold mb-4">CUSTOMER CARE</h3>
                        <ul>
                            <li className="mb-2"><a href="#" className="text-gray-600 hover:text-gray-800">Shipping Policy</a></li>
                            <li className="mb-2"><a href="#" className="text-gray-600 hover:text-gray-800">Return Policy</a></li>
                            <li className="mb-2"><a href="#" className="text-gray-600 hover:text-gray-800">Terms of Service</a></li>
                        </ul>
                    </div>

                    {/* Company Info + Follow dropup */}
                    <div ref={wrapperRef}>
                        <h3 className="text-lg font-bold mb-4">LAURYBLISS INC.</h3>
                        <p className="text-gray-600 mb-5">
                            222 Pacific Coast Hwy, #10-145, El Segundo, CA 90245, United States
                        </p>

                        {/* Follow button (click to toggle dropup) */}
                        <div className="relative inline-block">
                            <button
                                onClick={toggle}
                                aria-haspopup="true"
                                aria-expanded={isOpen}
                                className="bg-purple-600 text-white px-4 py-2 cursor-pointer rounded-full flex items-center mb-5 focus:outline-none focus:ring-2 focus:ring-purple-400"
                            >
                                <span className="mr-2">Follow on shop</span>
                                <ChevronUp className={`w-4 h-4 transform transition-transform ${isOpen ? 'rotate-0' : 'rotate-180'}`} />
                            </button>

                            {/* Dropup: visible only when isOpen true */}
                            <div
                                role="menu"
                                aria-hidden={!isOpen}
                                className={`absolute left-0 bottom-full mb-3 w-56 rounded-lg bg-white shadow-lg p-3 transform-gpu transition-all duration-150 ${isOpen ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'}`}
                            >
                                <div className="text-sm text-gray-700 mb-2">Follow us</div>
                                <div className="flex items-center justify-between space-x-3">
                                    <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="flex-1 py-2 px-3 rounded hover:bg-gray-50 text-gray-700 text-center">
                                        <i className="fab fa-facebook text-xl" aria-hidden="true"></i>
                                        <span className="sr-only">Facebook</span>
                                    </a>
                                    <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="flex-1 py-2 px-3 rounded hover:bg-gray-50 text-gray-700 text-center">
                                        <i className="fab fa-instagram text-xl" aria-hidden="true"></i>
                                        <span className="sr-only">Instagram</span>
                                    </a>
                                    <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="flex-1 py-2 px-3 rounded hover:bg-gray-50 text-gray-700 text-center">
                                        <i className="fab fa-tiktok text-xl" aria-hidden="true"></i>
                                        <span className="sr-only">TikTok</span>
                                    </a>
                                </div>
                            </div>
                        </div>
                        {/* end dropup */}
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
