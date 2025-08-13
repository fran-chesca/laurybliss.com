// resources/js/Pages/Admin/Users/Create.jsx
import React from 'react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';
import { useForm, Link } from '@inertiajs/react';

export default function CreateUser() {
    const { data, setData, post, processing, errors } = useForm({
        username: '',
        email: '',
        password: '',
        password2: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/admin/users/create/');
    };

    return (
        <AdminLayout title="Add User">
            <h1 className="text-xl font-bold mb-4">Add New User</h1>
            <form onSubmit={submit} className="space-y-4">
                <input type="text" placeholder="Username"
                       value={data.username}
                       onChange={e => setData('username', e.target.value)}
                       className="border p-2 w-full" />
                {errors.username && <div className="text-red-500">{errors.username}</div>}

                <input type="email" placeholder="Email (optional)"
                       value={data.email}
                       onChange={e => setData('email', e.target.value)}
                       className="border p-2 w-full" />
                {errors.email && <div className="text-red-500">{errors.email}</div>}

                <input type="password" placeholder="Password"
                       value={data.password}
                       onChange={e => setData('password', e.target.value)}
                       className="border p-2 w-full" />
                {errors.password && <div className="text-red-500">{errors.password}</div>}

                <input type="password" placeholder="Confirm Password"
                       value={data.password2}
                       onChange={e => setData('password2', e.target.value)}
                       className="border p-2 w-full" />
                {errors.password2 && <div className="text-red-500">{errors.password2}</div>}

                <button type="submit" disabled={processing}
                        className="bg-blue-500 text-white px-4 py-2 rounded">
                    Save
                </button>
                <Link href="/admin/users" className="ml-2">Cancel</Link>
            </form>
        </AdminLayout>
    );
}
