import React, { useEffect, useState } from 'react'
import { router, usePage, Link } from '@inertiajs/react'
import { Button } from '../../components/admin/Button.jsx'
import { Input } from '../../components/admin/Input.jsx';
import {
    Table,
    TableHeader,
    TableRow,
    TableHead,
    TableBody,
    TableCell,
} from '../../components/admin/table.jsx'
import AdminLayout from '../../../Layouts/AdminLayout.jsx'

export default function Users() {
    const { users: initial, pagination, filters } = usePage().props
    const [users, setUsers] = useState(initial)
    const [q, setQ] = useState(filters.q || "")

    useEffect(() => {
        setUsers(initial)
    }, [initial])

    const applySearch = () => {
        router.get('/admin/users', { q })
    }

    const deleteUser = id => {
        if (!confirm('Delete user?')) return
        router.delete(`/admin/users/${id}/delete/`, {
            onSuccess: () => setUsers(u => u.filter(x => x.id !== id))
        })
    }

    return (
        <AdminLayout title="Manage Users">
            <div className="flex mb-4 gap-2">
                <Input
                    placeholder="Search by name or email…"
                    value={q}
                    onChange={e => setQ(e.target.value)}
                />
                <Button onClick={applySearch}>Search</Button>
                <Link
                    href="/admin/users/create/"
                    className="ml-auto bg-green-600 text-white px-4 py-2 rounded"
                >+ New User</Link>
            </div>

            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Staff</TableHead>
                        <TableHead>Approved</TableHead>
                        <TableHead>Verified</TableHead>
                        <TableHead>Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={7} className="text-center p-4">No users.</TableCell>
                        </TableRow>
                    )}
                    {users.map(u => (
                        <TableRow key={u.id}>
                            <TableCell>{u.id}</TableCell>
                            <TableCell>{u.email}</TableCell>
                            <TableCell>{u.role}</TableCell>
                            <TableCell>{u.is_staff ? 'Yes' : 'No'}</TableCell>
                            <TableCell>{u.is_approved ? 'Yes' : 'No'}</TableCell>
                            <TableCell>{u.email_verified ? 'Yes' : 'No'}</TableCell>
                            <TableCell className="space-x-2">
                                <Link href={`/admin/users/${u.id}/edit/`} className="text-blue-600">Edit</Link>
                                <Button variant="link" className="text-red-600" onClick={() => deleteUser(u.id)}>
                                    Delete
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            <div className="flex justify-center items-center gap-2 mt-4">
                {pagination.has_prev && (
                    <Button onClick={() => router.get('/admin/users', { page: pagination.page - 1, q })}>
                        Prev
                    </Button>
                )}
                <span>Page {pagination.page} of {pagination.total_pages}</span>
                {pagination.has_next && (
                    <Button onClick={() => router.get('/admin/users', { page: pagination.page + 1, q })}>
                        Next
                    </Button>
                )}
            </div>
        </AdminLayout>
    )
}
