import React, { useState } from 'react';
import { router ,Link} from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function Categories({ categories = [], pagination = {} }) {
    const [search, setSearch] = useState("");

    const handleDelete = (id) => {
        if (confirm("Are you sure you want to delete this category?")) {
            router.post(`/admin/categories/${id}/delete/`);
        }
    };

    const handleSearch = () => {
        router.get("/admin/categories", { search });
    };

    const changePage = (page) => {
        router.get("/admin/categories", { page, search });
    };

    return (
        <AdminLayout>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-[#2f365f]">All Categories</h1>
                <Link href="/admin/categories/create" className="bg-orange-500 text-white px-4 py-2 rounded shadow hover:bg-orange-600">
                    + Add Category
                </Link>
            </div>

            <div className="mb-4 flex gap-2 items-center">
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search categories..."
                    className="border p-2 rounded w-full md:w-1/3"
                />
                <button onClick={handleSearch} className="bg-blue-600 text-white px-4 py-2 rounded">
                    🔍 Search
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {categories.length === 0 ? (
                    <p className="text-gray-500">No categories found.</p>
                ) : (
                    categories.map((cat) => (
                        <div key={cat.id} className="bg-white p-4 rounded shadow flex justify-between items-center">
                            <div>
                                <h2 className="font-bold text-lg">{cat.name}</h2>
                                {cat.parent && <p className="text-sm text-gray-500">Parent: {cat.parent}</p>}
                                {cat.category_image && <img src={cat.category_image} alt={cat.name} className="w-20 h-20 rounded mt-2" />}
                            </div>
                            <div className="flex flex-col gap-2 text-right">
                                <Link href={`/admin/categories/${cat.id}/edit`} className="text-blue-600 hover:underline">Edit</Link>
                                <button onClick={() => handleDelete(cat.id)} className="text-red-600 hover:underline">Delete</button>
                            </div>

                        </div>
                    ))
                )}
            </div>

            <div className="flex justify-center gap-4 mt-6">
                {pagination?.has_prev && (
                    <button onClick={() => changePage(pagination.page - 1)} className="bg-gray-200 px-3 py-1 rounded">Prev</button>
                )}
                <span>Page {pagination.page}</span>
                {pagination?.has_next && (
                    <button onClick={() => changePage(pagination.page + 1)} className="bg-gray-200 px-3 py-1 rounded">Next</button>
                )}
            </div>
        </AdminLayout>
    );
}
