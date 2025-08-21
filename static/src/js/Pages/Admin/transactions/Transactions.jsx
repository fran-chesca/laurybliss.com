// resources/js/Pages/Admin/Transactions.jsx
import React, { useState, useEffect } from 'react';
import { router, Link, usePage, useForm } from '@inertiajs/react';
import { Search } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';

export default function Transactions() {
    const page = usePage();
    const {
        transactions: initial = [],
        pagination: initialPagination = {},
        filters: initialFilters = {},
        auth = {},
    } = page.props || {};

    const currentUser = auth.user || {};
    const canDelete = Boolean(currentUser.is_superuser) || currentUser.role === 'admin';
    const canUpdateStatus = Boolean(currentUser.is_staff) ||
        Boolean(currentUser.is_superuser);
    // local state
    const [transactions, setTransactions] = useState(initial);
    const [pagination, setPagination] = useState(initialPagination);
    const [filters, setFilters] = useState(initialFilters);
    const [search, setSearch] = useState(initialFilters.search || '');
    const [sort, setSort] = useState(initialFilters.sort || 'recent');
    const [statusFilter, setStatusFilter] = useState(initialFilters.status || '');
    const [editingStatus, setEditingStatus] = useState({});
    const [saving, setSaving] = useState({});
    const [deleting, setDeleting] = useState({});

    useEffect(() => {
        setTransactions(initial);
        setPagination(initialPagination);
        setFilters(initialFilters);
        setSearch(initialFilters.search || '');
        setSort(initialFilters.sort || 'recent');
        setStatusFilter(initialFilters.status || '');
    }, [page.props]);

    const applyFilters = () => {
        router.get('/admin/transactions', {
            search,
            sort,
            status: statusFilter || undefined
        }, { preserveState: false });
    };

    const changePage = (pageNum) => {
        router.get('/admin/transactions', {
            page: pageNum,
            search,
            sort,
            status: statusFilter || undefined
        }, { preserveState: false });
    };

    const handleDelete = (id) => {
        if (!canDelete) {
            alert('You are not allowed to delete transactions.');
            return;
        }
        if (!confirm('Delete this transaction?')) return;

        setDeleting(prev => ({ ...prev, [id]: true }));

        router.post(`/admin/transactions/${id}/delete/`, { _method: 'delete' }, {
            onSuccess: () => {
                setTransactions(ts => ts.filter(t => t.id !== id));
                setDeleting(prev => ({ ...prev, [id]: false }));
            },
            onError: () => {
                alert('Failed to delete transaction.');
                setDeleting(prev => ({ ...prev, [id]: false }));
            }
        });
    };

    const handleStatusSelect = (id, value) => {
        setEditingStatus(prev => ({ ...prev, [id]: value }));
    };

    // helper: try prop token first, fallback to cookie
    // near top of component (you already have `const page = usePage();`)
    const pageProps = page.props || {};

// helper: try Inertia-provided token first, then cookie
    const getCsrfToken = () => {
        const tokenFromProps = pageProps.csrf || window.__INERTIA__?.page?.props?.csrf;
        if (tokenFromProps) return tokenFromProps;

        const match = document.cookie.split(';').map(c => c.trim()).find(c => c.startsWith('XSRF-TOKEN='));
        return match ? decodeURIComponent(match.split('=')[1]) : '';
    };


    const handleSaveStatus = async (id) => {
        if (!canUpdateStatus) {
            alert('You are not allowed to update transaction status.');
            return;
        }

        const row = transactions.find(t => t.id === id);
        if (!row) return;

        const newStatus = editingStatus[id] ?? row.status;
        if (!newStatus || newStatus === row.status) {
            alert('Please select a different status before saving.');
            return;
        }

        // show saving state immediately
        setSaving(prev => ({ ...prev, [id]: true }));

        // ensure the "Saving…" text shows for at least 2000ms
        const minDelay = new Promise(resolve => setTimeout(resolve, 2000));

        const token = getCsrfToken();
        if (!token) {
            // still wait the min delay so the UI doesn't flash
            await minDelay;
            alert('CSRF token missing in client — reload the page.');
            setSaving(prev => ({ ...prev, [id]: false }));
            return;
        }

        try {
            const res = await fetch(`/admin/transactions/${id}/update-status/`, {
                method: 'POST',
                credentials: 'include', // ensure cookies are sent
                headers: {
                    'X-XSRF-TOKEN': token, // matches your server CSRF_HEADER_NAME
                    'Accept': 'application/json',
                    'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
                },
                body: new URLSearchParams({ status: newStatus }).toString()
            });

            // parse response safely
            const text = await res.text();
            let json;
            try { json = text ? JSON.parse(text) : {}; } catch (err) { throw new Error(`Server returned status ${res.status}`); }

            if (!res.ok) throw json;

            if (json.success) {
                setTransactions(ts => ts.map(t => t.id === id ? { ...t, status: json.new_status } : t));
                setEditingStatus(prev => { const copy = { ...prev }; delete copy[id]; return copy; });
            } else {
                alert(json.error || 'Failed to update status.');
            }
        } catch (err) {
            console.error('handleSaveStatus failed:', err);
            alert(err?.error || err?.message || 'Network or server error while updating status.');
        } finally {
            // wait until both the request finished and the minimum display time passed
            await minDelay;
            setSaving(prev => ({ ...prev, [id]: false }));
        }
    };

    console.log("inertia csrf:", window.__INERTIA__?.page?.props?.csrf);
    console.log("cookie:", document.cookie);
    console.log("csrftoken cookie:", document.cookie.split(';').find(c => c.trim().startsWith('csrftoken=')));


    return (
        <AdminLayout>
            <h1 className="text-3xl font-bold text-[#2f365f] mb-6">Transactions</h1>

            {/* Filters */}
            <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search by product or buyer…"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="p-2 pl-10 border rounded w-full"
                    />
                    <Search className="absolute top-2.5 left-2.5 w-5 h-5 text-gray-500" />
                </div>

                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="p-2 border rounded">
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                </select>

                <select value={sort} onChange={e => setSort(e.target.value)} className="p-2 border rounded">
                    <option value="recent">Newest first</option>
                    <option value="oldest">Oldest first</option>
                </select>

                <div className="flex gap-2">
                    <button onClick={applyFilters} className="bg-green-500 text-white px-4 py-2 rounded hover:bg-blue-700">Apply Filters</button>
                    <button onClick={() => { setSearch(''); setStatusFilter(''); setSort('recent'); router.get('/admin/transactions', { page: 1 }, { preserveState: false }); }} className="bg-gray-200 px-4 py-2 rounded">Clear</button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white p-6 rounded-xl shadow overflow-auto">
                <table className="min-w-full text-sm divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                    <tr>
                        {["ID","Product","Buyer","Qty","Amount","Status","Payment","Date","Actions"].map(h => (
                            <th key={h} className="text-left px-4 py-2">{h}</th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {transactions.length === 0 && (
                        <tr><td colSpan="9" className="text-center p-4 text-gray-500">No transactions found.</td></tr>
                    )}
                    {transactions.map(tx => (
                        <tr key={`${tx.id}-${tx.status}`} className="border-b hover:bg-gray-50">
                            <td className="px-4 py-2">#{tx.id}</td>
                            <td className="px-4 py-2">{tx.product_title}</td>
                            <td className="px-4 py-2">{tx.buyer_username}</td>
                            <td className="px-4 py-2">{tx.quantity}</td>
                            <td className="px-4 py-2 text-orange-500 font-bold">${tx.total_amount}</td>
                            <td className="px-4 py-2 flex items-center gap-2">
                                <select value={editingStatus[tx.id] ?? tx.status} onChange={e => handleStatusSelect(tx.id, e.target.value)} className="border rounded px-2 py-1" disabled={!canUpdateStatus}>
                                    <option value="pending">Pending</option>
                                    <option value="shipped">Shipped</option>
                                    <option value="delivered">Delivered</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                                <button onClick={() => handleSaveStatus(tx.id)} disabled={saving[tx.id] || !canUpdateStatus} className="bg-orange-500 cursor-pointer text-white px-3 py-1 rounded hover:bg-orange-300 text-xs disabled:opacity-50">
                                    {saving[tx.id] ? 'Saving…' : 'Save'}
                                </button>
                            </td>
                            <td className="px-4 py-2 uppercase">{tx.payment_method}</td>
                            <td className="px-4 py-2 text-gray-500">{tx.created_at}</td>
                            <td className="px-4 py-2 space-x-2">
                                <Link href={`/admin/transactions/${tx.id}/`} className="bg-green-500 text-white px-2 py-1 cursor-pointer rounded ml-2">View</Link>
                                {canDelete && <button onClick={() => handleDelete(tx.id)} className="bg-red-500 text-white px-2 py-1 cursor-pointer rounded ml-2" disabled={deleting[tx.id]}>{deleting[tx.id] ? 'Deleting…' : 'Delete'}</button>}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-center items-center gap-3 mt-6 text-sm text-gray-600">
                {pagination?.has_prev && <button onClick={() => changePage(pagination.page - 1)} className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300">Prev</button>}
                <span>Page {pagination.page} of {pagination.total_pages}</span>
                {pagination?.has_next && <button onClick={() => changePage(pagination.page + 1)} className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300">Next</button>}
            </div>
        </AdminLayout>
    );
}
