import React, { useState, useEffect } from 'react';
import { Link } from '@inertiajs/react';
import { useMegaMenu } from "./MegaMenuContext.jsx";
import { FiMenu } from "react-icons/fi";
import axios from 'axios';

const MegaMenuColumn = ({ title, items, onItemClick, selectedItem }) => (
    <div>
        {title && <h4 className="font-bold text-gray-800 mb-3 uppercase text-sm">{title}</h4>}
        <ul className="space-y-2 text-sm text-gray-600">
            {items.map((item, index) => (
                <li key={index}>
                    <button
                        onClick={() => onItemClick(item)}
                        className={`hover:text-blue-500 text-left w-full py-1 transition-colors ${
                            selectedItem?.name === item.name ? 'text-blue-600 font-medium' : ''
                        }`}
                    >
                        {item.name}
                        {item.product_count > 0 && (
                            <span className="text-xs text-gray-400 ml-2">({item.product_count})</span>
                        )}
                    </button>
                </li>
            ))}
        </ul>
    </div>
);

const CircularImageCard = ({ item, isCategory }) => (
    <div className="flex flex-col items-center space-y-2 group">
        <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-gray-200 shadow-md group-hover:border-blue-400 transition-colors">
            {isCategory ? (
                item.category_image ? (
                    <img
                        src={item.category_image}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                ) : (
                    <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                        <span className="text-gray-500 text-xs">No image</span>
                    </div>
                )
            ) : (
                <img
                    src={item.image_url || '/static/images/placeholder-product.png'}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
            )}
        </div>
        <p className="text-sm font-medium text-gray-800 text-center max-w-[100px] truncate group-hover:text-blue-600 transition-colors">
            {isCategory ? item.name : item.title}
        </p>
        {!isCategory && (
            <p className="text-xs text-gray-600">${item.price.toFixed(2)}</p>
        )}
    </div>
);

export default function Previewpage({ linkTextColor }) {
    const { isMegaOpen, setMegaOpen } = useMegaMenu();
    const [currentPath, setCurrentPath] = useState(
        typeof window !== 'undefined' ? window.location.pathname : '/'
    );
    const [selectedItem, setSelectedItem] = useState(null);
    const [isParent, setIsParent] = useState(false);
    const [menuData, setMenuData] = useState({
        allCategories: [],
        productsByCategory: {},
        categories: {}
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const onLoc = () => setCurrentPath(window.location.pathname);
        window.addEventListener('popstate', onLoc);
        return () => window.removeEventListener('popstate', onLoc);
    }, []);

    // Hide dropdown when navigating
    useEffect(() => setMegaOpen(currentPath === '/products'), [currentPath]);

    // Fetch mega menu data
    useEffect(() => {
        const fetchMenuData = async () => {
            try {
                setLoading(true);
                const response = await axios.get('/mega-menu/');
                setMenuData(response.data);
                setError(null);
            } catch (err) {
                console.error('Error fetching mega menu data:', err);
                setError('Failed to load menu data');
            } finally {
                setLoading(false);
            }
        };

        fetchMenuData();
    }, []);

    const handleCategoryClick = (category) => {
        setSelectedItem(category);
        setIsParent(category.is_parent || false);
    };

    return (
        <li
            className="relative group list-none"
            onMouseEnter={() => setMegaOpen(true)}
            onMouseLeave={() => setMegaOpen(false)}
        >
            <Link
                href="/products"
                onClick={() => setMegaOpen(false)}
                className={`
                    pb-1 transition-colors flex items-center gap-1 px-4 cursor-pointer
                    ${currentPath === '/products'
                    ? 'text-black'
                    : `${linkTextColor} hover:text-blue-400`}
                `}
            >
                <FiMenu className={`text-gray-500 text-lg ${linkTextColor}`} />
                <span className={`text-lg text-gray-700 font-bold ${linkTextColor}`}>Products</span>
            </Link>

            <div
                className={`
                    absolute left-1/2 top-full transform -translate-x-1/9
                    w-screen max-w-screen-xl bg-white shadow-2xl border-t border-gray-200 mt-2
                    transition-all duration-300 ease-out z-50 overflow-x-hidden
                    ${isMegaOpen
                    ? 'opacity-100 pointer-events-auto'
                    : 'opacity-0 pointer-events-none'}
                `}
            >
                <div className="max-h-[580px] overflow-y-auto grid grid-cols-2 gap-8 px-6 md:px-8 py-8">
                    {/* Left Column - All Categories with scroll */}
                    <div className="space-y-6 overflow-y-auto max-h-[500px] pr-4">
                        {loading ? (
                            <div className="flex items-center justify-center h-40">
                                <p className="text-gray-500">Loading categories...</p>
                            </div>
                        ) : error ? (
                            <div className="text-red-500 text-sm">{error}</div>
                        ) : (
                            <MegaMenuColumn
                                items={menuData.allCategories}
                                onItemClick={handleCategoryClick}
                                selectedItem={selectedItem}
                            />
                        )}
                    </div>

                    {/* Right Column - Circular Images */}
                    <div className="p-4">
                        {loading ? (
                            <div className="flex items-center justify-center h-full">
                                <p className="text-gray-500">Loading preview...</p>
                            </div>
                        ) : error ? (
                            <div className="text-red-500 text-sm">{error}</div>
                        ) : selectedItem ? (
                            <div>
                                <h3 className="text-xl font-bold mb-6 text-center">{selectedItem.name}</h3>
                                <div className="grid grid-cols-3 gap-6">
                                    {isParent ? (
                                        // Show child categories
                                        menuData.categories[selectedItem.name]?.map((child, index) => (
                                            <CircularImageCard
                                                key={index}
                                                item={child}
                                                isCategory={true}
                                            />
                                        )) || (
                                            <p className="text-gray-500 col-span-3 text-center">
                                                No subcategories found
                                            </p>
                                        )
                                    ) : menuData.productsByCategory[selectedItem.name] ? (
                                        // Show products
                                        menuData.productsByCategory[selectedItem.name]
                                            .slice(0, 6)
                                            .map((product, index) => (
                                                <CircularImageCard
                                                    key={index}
                                                    item={product}
                                                    isCategory={false}
                                                />
                                            ))
                                    ) : (
                                        <p className="text-gray-500 col-span-3 text-center">
                                            No items to display
                                        </p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-full">
                                <p className="text-gray-500">Select a category to preview</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </li>
    );
}