import React, { useState } from 'react';
import { router, Link } from '@inertiajs/react';
import { Search } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function ReviewList({ reviews, pagination = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || "");
    const [rating, setRating] = useState(filters.rating || "");
    const [startDate, setStartDate] = useState(filters.start_date || "");
    const [sort, setSort] = useState(filters.sort || "date_desc");

    const applyFilters = () => {
        router.get("/admin/reviews", {
            search,
            rating,
            start_date: startDate,
            sort,
        }, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const changePage = (page) => {
        router.get("/admin/reviews", {
            page,
            search,
            rating,
            start_date: startDate,
            sort,
        }, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const handleDelete = (id) => {
        if (confirm("Are you sure you want to delete this review?")) {
            router.delete(`/admin/reviews/${id}/delete/`);
        }
    };

    return (
        <AdminLayout>
            <div className="p-6 bg-white rounded shadow">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-[#2f365f]">Reviews</h1>
                    <Link href="/admin/reviews/create/" className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600">
                        + Add Review
                    </Link>
                </div>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6 items-center">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="p-2 pl-10 border rounded w-full"
                        />
                        <button
                            onClick={applyFilters}
                            className="absolute top-1.5 left-2.5 text-gray-500 hover:text-gray-800"
                        >
                            <Search className="w-5 h-5" />
                        </button>
                    </div>

                    <select value={rating} onChange={(e) => setRating(e.target.value)} className="p-2 border rounded">
                        <option value="">All Ratings</option>
                        {[1, 2, 3, 4, 5].map(r => (
                            <option key={r} value={r}>{r} Star</option>
                        ))}
                    </select>

                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="p-2 border rounded"
                    />

                    <select value={sort} onChange={(e) => setSort(e.target.value)} className="p-2 border rounded">
                        <option value="date_desc">Newest First</option>
                        <option value="date_asc">Oldest First</option>
                        <option value="rating_desc">Highest Rated</option>
                        <option value="rating_asc">Lowest Rated</option>
                    </select>

                    <button
                        onClick={applyFilters}
                        className="bg-green-500 text-white px-4 py-2 cursor-pointer rounded hover:bg-orange-500"
                    >
                        Apply Filters
                    </button>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left border-collapse">
                        <thead className="bg-gray-100 text-xs text-gray-600 uppercase">
                        <tr>
                            <th className="p-2 border">Product</th>
                            <th className="p-2 border">Rating</th>
                            <th className="p-2 border">Reviewer</th>
                            <th className="p-2 border">Title</th>
                            <th className="p-2 border">Date</th>
                            <th className="p-2 border">Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {reviews.length === 0 && (
                            <tr>
                                <td colSpan="6" className="p-4 text-center text-gray-500">No reviews found.</td>
                            </tr>
                        )}
                        {reviews.map((review) => (
                            <tr key={review.id} className="hover:bg-gray-50 border-t">
                                <td className="p-2">{review.product}</td>
                                <td className="p-2">{review.rating}</td>
                                <td className="p-2">{review.reviewer}</td>
                                <td className="p-2">{review.review_title}</td>
                                <td className="p-2">{review.created_at}</td>
                                <td className="p-2 space-x-2">
                                    <Link href={`/admin/reviews/${review.id}/`} className="text-blue-600 hover:underline">View</Link>
                                    <Link href={`/admin/reviews/${review.id}/edit/`} className="text-yellow-600 hover:underline">Edit</Link>
                                    <button onClick={() => handleDelete(review.id)} className="text-red-600 hover:underline">Delete</button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex justify-center items-center gap-3 mt-6 text-sm text-gray-600">
                    {pagination.has_prev && (
                        <button onClick={() => changePage(pagination.page - 1)} className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300">
                            Prev
                        </button>
                    )}
                    <span>Page {pagination.page} of {pagination.total_pages}</span>
                    {pagination.has_next && (
                        <button onClick={() => changePage(pagination.page + 1)} className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300">
                            Next
                        </button>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
