import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';

const CategoryGrid = ({ categories = [] }) => {
    const ITEMS_PER_PAGE = 12;
    const chunks = [];

    for (let i = 0; i < categories.length; i += ITEMS_PER_PAGE) {
        chunks.push(categories.slice(i, i + ITEMS_PER_PAGE));
    }

    const [chunkIndex, setChunkIndex] = useState(0);
    const [hovered, setHovered] = useState(false);

    const nextChunk = () => {
        if (chunkIndex < chunks.length - 1) {
            setChunkIndex(chunkIndex + 1);
        }
    };

    const prevChunk = () => {
        if (chunkIndex > 0) {
            setChunkIndex(chunkIndex - 1);
        }
    };

    return (
        <div
            className="bg-white p-6 rounded-lg shadow-md relative"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold">Categories</h2>
                <Link href="/categories" className="text-green-600 hover:underline flex items-center gap-1">
                    View All <span>→</span>
                </Link>
            </div>

            {/* 2 rows of 6 items = 12 grid items per chunk */}
            <div className="grid grid-cols-6 grid-rows-2 gap-6">
                {chunks[chunkIndex]?.map(category => (
                    <CategoryCard
                        key={category.id}
                        id={category.id}
                        name={category.name}
                        image={category.category_image}
                    />
                ))}
            </div>

            {/* Pagination buttons (only show on hover) */}
            {hovered && (
                <>
                    {chunkIndex > 0 && (
                        <button
                            onClick={prevChunk}
                            className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black text-white p-2 z-10 rounded-full shadow-lg"
                        >
                            <ChevronLeftIcon className="h-4 w-4" />
                        </button>
                    )}
                    {chunkIndex < chunks.length - 1 && (
                        <button
                            onClick={nextChunk}
                            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black text-white p-2 z-10 rounded-full shadow-lg"
                        >
                            <ChevronRightIcon className="h-4 w-4" />
                        </button>
                    )}
                </>
            )}
        </div>
    );
};


const CategoryCard = ({ id, name, image }) => (
    <Link
        href={`/products?category=${encodeURIComponent(name)}`}
        className="flex flex-col items-center text-center"
    >
        <div className="group w-30 h-30 rounded-full overflow-hidden border border-gray-200 hover:border-2 hover:border-green-600 transition-all duration-200 shadow-sm mb-2 bg-gray-100 cursor-pointer">
            {image ? (
                <img
                    src={image}
                    alt={name}
                    className="w-full h-full object-cover transform transition-transform duration-300 group-hover:scale-105"
                />
            ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                    No Image
                </div>
            )}
        </div>


        <p className="text-lg font-medium truncate">{name}</p>
    </Link>
);

export default CategoryGrid;
