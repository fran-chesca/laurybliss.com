import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import Slider from 'rc-slider';
import 'rc-slider/assets/index.css';
import { currencies, useCurrency } from './CurrencyContext.jsx';

export default function Filter({
                                   categories = {},
                                   activeCategories = [],
                                   onFilterChange,
                                   setIsCartOpen,
                                   isCartOpen
                               }) {
    const [openParent, setOpenParent] = useState(null);
    const [selected, setSelected] = useState({
        categories: activeCategories,
        priceRange: [0, 1000000]
    });

    const { selectedCurrency, setSelectedCurrency } = useCurrency();

    // Handle category checkbox changes
    const handleCheckboxChange = (categoryName) => {
        let newCategories;

        // Check if it's a parent category with children
        const childCategories = categories[categoryName];
        const hasChildren = Array.isArray(childCategories) && childCategories.length > 0;

        // Include all children when parent is clicked
        const allRelated = hasChildren
            ? [categoryName, ...childCategories.map(c => c.name)]
            : [categoryName];

        const isSelected = allRelated.every(cat => selected.categories.includes(cat));

        if (isSelected) {
            // Remove all related categories
            newCategories = selected.categories.filter(c => !allRelated.includes(c));
        } else {
            // Add all related categories (merge without duplicates)
            newCategories = Array.from(new Set([...selected.categories, ...allRelated]));
        }

        setSelected((prev) => ({ ...prev, categories: newCategories }));

        onFilterChange({
            categories: newCategories,
            priceRange: selected.priceRange
        });
    };


    // Handle price slider change
    const onPriceChange = (range) => {
        const updated = { ...selected, priceRange: range };
        setSelected(updated);

        onFilterChange({
            categories: updated.categories,
            priceRange: range
        });
    };

    // Lock scroll when cart is open
    useEffect(() => {
        document.body.style.overflow = isCartOpen ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [isCartOpen]);

    // Load saved currency from localStorage
    useEffect(() => {
        const code = localStorage.getItem('currency');
        const saved = currencies.find(c => c.code === code);
        if (saved) setSelectedCurrency(saved);
    }, []);

    // Save currency when changed
    useEffect(() => {
        localStorage.setItem('currency', selectedCurrency.code);
    }, [selectedCurrency]);

    useEffect(() => {
        console.log("Received categories:", categories);
    }, [categories]);


    return (
        <div className="w-full max-w-xs p-4 bg-white rounded space-y-6">
            {/* Category Filter */}
            <div className="space-y-4">
                {Object.entries(categories).map(([parentName, children]) => {
                    const isArray = Array.isArray(children);
                    const hasChildren = isArray && children.length > 0;

                    // If category has no children, display as standalone
                    if (!hasChildren) {
                        return (
                            <div key={parentName} className="border-b border-gray-300 px-1 pb-2">
                                <button
                                    onClick={() => handleCheckboxChange(parentName)}
                                    className="w-full text-left text-gray-800 hover:text-green-600 font-medium"
                                >
                                    {parentName}
                                </button>
                            </div>
                        );
                    }

                    // Category has children (parent)
                    const isOpen = openParent === parentName;

                    return (
                        <div key={parentName} className="border-b border-gray-300 px-1 pb-2">
                            <button
                                onClick={() => {
                                    setOpenParent(isOpen ? null : parentName);
                                    handleCheckboxChange(parentName); // Filter by parent too
                                }}
                                className="w-full flex justify-between items-center text-left font-medium text-gray-800 hover:text-green-600"
                            >
                                <span>{parentName}</span>
                                {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                            </button>

                            {isOpen && (
                                <div className="pt-2 pl-4 space-y-2">
                                    {children.map((sub) => (
                                        <label key={sub.name} className="flex items-center space-x-2 text-sm">
                                            <input
                                                type="checkbox"
                                                checked={selected.categories.includes(sub.name)}
                                                onChange={() => handleCheckboxChange(sub.name)}
                                            />
                                            <span>{sub.name}</span>
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}

            </div>

            {/* Price Range Filter */}
            <div>
                <h3 className="font-semibold mb-2">Price Range</h3>
                <Slider
                    range
                    min={0}
                    max={1000000}
                    step={1000}
                    value={selected.priceRange}
                    onChange={onPriceChange}
                />
                <div className="flex justify-between text-sm mt-2">
                    <span>{selectedCurrency.symbol}{selected.priceRange[0].toLocaleString()}</span>
                    <span>{selectedCurrency.symbol}{selected.priceRange[1].toLocaleString()}</span>
                </div>
            </div>
        </div>
    );
}
