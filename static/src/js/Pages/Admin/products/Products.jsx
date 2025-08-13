import React, { useState } from "react";
import { router, usePage } from "@inertiajs/react";
import AdminLayout from "../../../Layouts/AdminLayout.jsx";
import { FaSearch } from "react-icons/fa";

export default function Products() {
    const { products = [], pagination = {}, filters = {}, categories = [], sellers = [], auth = {}, } = usePage().props;

    const [search, setSearch] = useState(filters.search || "");
    const [category, setCategory] = useState(filters.category || "");
    const [seller, setSeller] = useState(filters.seller || "");
    const [type, setType] = useState(filters.type || "");

    const applyFilters = () => {
        router.get("/admin/products", {
            search,
            category,
            seller,
            type,
        });
    };

    const changePage = (pageNum) => {
        router.get("/admin/products", {
            page: pageNum,
            search,
            category,
            seller,
            type,
        });
    };

    return (
        <AdminLayout>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-[#2f365f]">Products</h1>
                { (auth?.user?.is_superuser || auth?.user?.role === 'admin') && (
                    <a href="/admin/products/create" className="bg-orange-500 text-white px-4 py-2 rounded shadow">
                        ➕ Add Product
                    </a>
                )}
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg p-4 shadow mb-4 flex flex-wrap gap-4 items-center w-[65rem]">
                <div className="relative w-full md:w-1/4">
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="p-2 pl-10 border rounded w-full"
                    />
                    <button onClick={applyFilters} className="absolute left-2 top-2 text-gray-500">
                        <FaSearch />
                    </button>
                </div>
                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="p-2 border rounded w-full md:w-1/5"
                >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                    ))}
                </select>
                <select
                    value={seller}
                    onChange={(e) => setSeller(e.target.value)}
                    className="p-2 border rounded w-full md:w-1/5"
                >
                    <option value="">All Sellers</option>
                    {sellers.map((s) => (
                        <option key={s} value={s}>{s}</option>
                    ))}
                </select>
                <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="p-2 border rounded w-full md:w-1/5"
                >
                    <option value="">All Types</option>
                    <option value="single">Single Product</option>
                    <option value="grouped">Grouped Product</option>
                </select>
                <button onClick={applyFilters} className="bg-blue-600 text-white px-4 py-2 rounded">
                    Apply Filters
                </button>
            </div>

            {/* Product Table */}
            <div className="bg-white rounded-lg shadow overflow-x-auto">
                <table className="min-w-full text-xs text-left">
                    <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
                    <tr>
                        <th className="px-2 py-2">ID</th>
                        <th className="px-2 py-2">Title</th>
                        <th className="px-2 py-2">Slug</th>
                        <th className="px-2 py-2">Description</th>
                        <th className="px-2 py-2">Price</th>
                        <th className="px-2 py-2">Original Price</th>
                        <th className="px-2 py-2">Stock</th>
                        <th className="px-2 py-2">Created</th>
                        <th className="px-2 py-2">Updated</th>
                        <th className="px-2 py-2">Type</th>
                        <th className="px-2 py-2">Category</th>
                        <th className="px-2 py-2">Seller</th>
                        <th className="px-2 py-2">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {products.length === 0 && (
                        <tr>
                            <td colSpan="15" className="text-center py-4 text-gray-500">
                                No products found.
                            </td>
                        </tr>
                    )}
                    {products.map((p) => (
                        <tr key={p.id} className="border-b hover:bg-gray-50">
                            <td className="px-2 py-2">{p.id}</td>
                            <td className="px-2 py-2">{p.title}</td>
                            <td className="px-2 py-2">{p.slug}</td>
                            <td className="px-2 py-2">{p.description.slice(0, 50)}...</td>
                            <td className="px-2 py-2">${p.price}</td>
                            <td className="px-2 py-2">{p.original_price ? `$${p.original_price}` : "-"}</td>
                            <td className="px-2 py-2">{p.stock_quantity}</td>
                            <td className="px-2 py-2">{p.created_at}</td>
                            <td className="px-2 py-2">{p.updated_at}</td>
                            <td className="px-2 py-2">{p.type}</td>
                            <td className="px-2 py-2">{p.category}</td>
                            <td className="px-2 py-2">{p.seller}</td>
                            <td className="px-2 py-2 space-x-2">
                                <a href={`/admin/products/${p.id}/detail`} className="text-green-600 hover:underline">
                                    View
                                </a>
                                <a href={`/admin/products/${p.id}/edit`} className="text-blue-600 hover:underline">
                                    Edit
                                </a>
                                { (auth?.user?.is_superuser || auth?.user?.role === 'admin') && (
                                    <button onClick={() => confirm("Are you sure?") && router.delete(`/admin/products/${p.id}/delete/`)} className="text-red-600 hover:underline">
                                        Delete
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-center items-center gap-2 mt-6">
                {pagination?.has_prev && (
                    <button onClick={() => changePage(pagination.page - 1)} className="px-3 py-1 bg-gray-200 rounded">
                        Prev
                    </button>
                )}
                <span className="text-sm text-gray-600">
                    Page {pagination.page} of {pagination.total_pages}
                </span>
                {pagination?.has_next && (
                    <button onClick={() => changePage(pagination.page + 1)} className="px-3 py-1 bg-gray-200 rounded">
                        Next
                    </button>
                )}
            </div>
        </AdminLayout>
    );
}
