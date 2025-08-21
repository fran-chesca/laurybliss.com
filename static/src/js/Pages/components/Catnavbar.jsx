// resources/js/components/Catnavbar.jsx
import React, { useState, useEffect } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { FiMenu } from 'react-icons/fi';

/**
 * CategoryColumn
 * - parents: array of parent objects { id, name, category_image, children: [{id,name,...}] }
 * - onParentClick(parent) -> invoked when parent row is clicked
 * - onChildClick(child, parent) -> invoked when child clicked
 * - expandedParentId -> id currently expanded (or null)
 * - activeCategory -> currently selected category name (string)
 */
const CategoryColumn = ({
                            title,
                            parents = [],
                            onParentClick,
                            onChildClick,
                            expandedParentId,
                            activeCategory,
                            onAllClick, // 👈 new prop
                        }) => {
    return (
        <div>
            {title && (
                <h4
                    role="button"
                    tabIndex={0}
                    onClick={() => onAllClick && onAllClick()}
                    onKeyDown={(e) => { if (e.key === "Enter" && onAllClick) onAllClick(); }}
                    className={`font-bold mb-3 uppercase text-sm cursor-pointer transition-colors ${
                        activeCategory === null ? "text-black" : "text-gray-800 hover:text-black"
                    }`}
                >
                    {title}
                </h4>
            )}

            <ul className="space-y-2 text-sm text-gray-600">
                {parents.length === 0 ? (
                    <li className="text-gray-400 text-xs">No categories</li>
                ) : (
                    parents.map((parent) => {
                        const pid = parent.id ?? parent.name;
                        const hasChildren = Array.isArray(parent.children) && parent.children.length > 0;
                        const expanded = expandedParentId === pid;

                        return (
                            <li key={pid} className="mb-3">
                                <div
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => onParentClick(parent)}
                                    onKeyDown={(e) => { if (e.key === 'Enter') onParentClick(parent); }}
                                    className={`flex items-center justify-between cursor-pointer px-2 py-1 rounded hover:bg-gray-100 transition-colors ${
                                        !hasChildren && activeCategory === parent.name ? 'font-bold text-black' : ''
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        {parent.category_image && (
                                            <img
                                                src={parent.category_image}
                                                alt={parent.name}
                                                className="w-6 h-6 rounded-full object-cover"
                                            />
                                        )}
                                        <span className="text-sm">{parent.name}</span>
                                    </div>

                                    {hasChildren && (
                                        <span className="text-xs text-gray-500 select-none">
                                            {expanded ? '−' : '+'}
                                        </span>
                                    )}
                                </div>


                                {/* children (shown when expanded) */}
                                {hasChildren && expanded && (
                                    <ul className="pl-6 mt-2 space-y-1">
                                        {parent.children.map((child) => (
                                            <li
                                                key={child.id ?? child.name}
                                                role="button"
                                                tabIndex={0}
                                                onClick={(ev) => { ev.stopPropagation(); onChildClick(child, parent); }}
                                                onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); onChildClick(child, parent); } }}
                                                className={`cursor-pointer text-sm transition-colors px-2 py-1 rounded hover:bg-gray-100 ${
                                                    activeCategory === child.name ? 'font-bold text-black' : 'text-gray-600 hover:text-gray-900'
                                                }`}
                                            >
                                                {child.name}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </li>
                        );
                    })
                )}
            </ul>
        </div>
    );
};

export default function Catnavbar({
                                      visible,
                                      onMouseEnter,
                                      onMouseLeave,
                                      activeCategory,
                                      setActiveCategory,
                                      setMegaOpen,
                                      linkTextColor = 'text-gray-700',
                                  }) {
    // Expect middleware to provide navbarCategories as an array of parents
    const { navbarCategories, productsByNavbarCategory } = usePage().props || {};

    // Normalize categories: accept array or object map (keeps your existing behavior)
    const parents =
        Array.isArray(navbarCategories)
            ? navbarCategories
            : navbarCategories && typeof navbarCategories === 'object'
                ? Object.keys(navbarCategories).map((k) => {
                    const v = navbarCategories[k];
                    if (v && v.name) {
                        return { id: v.id ?? k, name: v.name, category_image: v.category_image ?? null, children: v.children ?? [] };
                    }
                    return { id: k, name: k, children: Array.isArray(v) ? v : [] };
                })
                : [];

    const productsMap = productsByNavbarCategory || {};
    const allProducts = Object.values(productsMap).flat();

    // local UI: which parent is expanded
    const [expandedParentId, setExpandedParentId] = useState(null);

    // When menu becomes visible, do NOT auto-select a category (stay with current activeCategory).
    // But you may want to reset expansion — not doing that preserves user's expanded parent while interacting.
    useEffect(() => {
        if (!visible) {
            // when menu closes, collapse expanded parent (optional). Comment out if you want expansion persisted.
            setExpandedParentId(null);
        }
    }, [visible]);

    if (!visible) return null;

    // Parent click behavior:
    // - if parent has children -> toggle expand/collapse
    // - if parent has NO children -> select parent (setActiveCategory)
    const handleParentClick = (parent) => {
        const pid = parent.id ?? parent.name;
        const hasChildren = Array.isArray(parent.children) && parent.children.length > 0;

        if (hasChildren) {
            setExpandedParentId((prev) => (prev === pid ? null : pid));
            // do not set activeCategory here; user should click a child to load products
        } else {
            // select parent as category
            setExpandedParentId(null);
            setActiveCategory(parent.name);
            setMegaOpen(true); // keep menu open to allow further interaction
        }
    };

    const handleChildClick = (child, parent) => {
        // ensure parent remains expanded while user interacts
        const pid = parent.id ?? parent.name;
        setExpandedParentId(pid);
        setActiveCategory(child.name);
        setMegaOpen(true);
    };

    return (
        <div
            className="absolute top-full left-[-70px] w-screen bg-white z-30 border-t border-gray-200 transition-opacity duration-200 ease-in-out"
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            tabIndex={-1}
        >
            <div className="px-8 py-4">
                <div className="flex h-[470px] overflow-hidden">
                    {/* Left: categories column */}
                    <div className="w-64 p-4 border-r overflow-y-auto max-h-[420px] scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100">
                        <CategoryColumn
                            title="Toutes les catégories"
                            parents={parents}
                            onParentClick={handleParentClick}
                            onChildClick={handleChildClick}
                            expandedParentId={expandedParentId}
                            activeCategory={activeCategory}
                            onAllClick={() => {
                                setActiveCategory(null); // 👈 show all products
                                setMegaOpen(true);
                            }}
                        />

                    </div>

                    {/* Right: optional products preview */}
                    <div className="flex-[3] p-6 overflow-x-auto min-w-[1040px]">
                        <h2 className="text-lg font-bold text-gray-800 mb-4">
                            {activeCategory ? `${activeCategory} Products` : 'All Products'}
                        </h2>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                            {(activeCategory ? (productsMap[activeCategory] || []) : allProducts).length === 0 ? (
                                <div className="col-span-4 text-gray-500">No products available</div>
                            ) : (
                                (activeCategory ? (productsMap[activeCategory] || []) : allProducts).map((product) => {
                                    const slug = product?.slug ?? product?.id ?? null;
                                    const title = product?.title ?? product?.name ?? 'Untitled';
                                    const image = product?.image_url ?? product?.image ?? '/placeholder.jpg';
                                    const href = slug ? `/products/${slug}` : `/products?q=${encodeURIComponent(title)}`;

                                    return (
                                        <Link
                                            key={slug ?? title}
                                            href={href}
                                            className="text-center"
                                            onClick={() => {
                                                // close menu when navigating away
                                                setMegaOpen(false);
                                            }}
                                        >
                                            <img
                                                src={image}
                                                alt={title}
                                                className="w-24 h-24 rounded-full object-cover mx-auto hover:scale-105 transition-transform"
                                            />
                                            <p className="text-xs mt-2 text-gray-700 font-medium truncate">{title}</p>
                                        </Link>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
