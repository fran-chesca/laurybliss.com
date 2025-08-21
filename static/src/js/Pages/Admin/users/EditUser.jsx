import React from 'react';
import AdminLayout from '../../../Layouts/AdminLayout.jsx';
import { useForm, Link } from '@inertiajs/react';

export default function EditUser({ user }) {
    const { data, setData, post, processing, errors } = useForm({
        _method: 'patch', // Laravel-style method override
        username: user.username || '',
        email: user.email || '',
        full_name: user.full_name || '',
        phone: user.phone || '',
        gender: user.gender || '',
        date_of_birth: user.date_of_birth || '',
        country: user.country || '',
        address: user.address || '',
        password: '',
        profile_picture: null,
    });

    const submit = (e) => {
        e.preventDefault();
        post(`/admin/users/${user.id}/edit/`, {
            forceFormData: true, // allow file upload
        });
    };

    return (
        <AdminLayout title={`Edit User: ${user.username}`}>
            <h1 className="text-xl font-bold mb-4">Edit User</h1>

            {user.profile_picture && (
                <div className="mb-4">
                    <img
                        src={user.profile_picture}
                        alt="Profile"
                        className="w-24 h-24 rounded-full object-cover"
                    />
                </div>
            )}

            <form onSubmit={submit} className="space-y-4">
                <input type="text" placeholder="Username" value={data.username}
                       onChange={e => setData('username', e.target.value)} className="border p-2 w-full" />
                {errors.username && <div className="text-red-500">{errors.username}</div>}

                <input type="email" placeholder="Email" value={data.email}
                       onChange={e => setData('email', e.target.value)} className="border p-2 w-full" />
                {errors.email && <div className="text-red-500">{errors.email}</div>}

                <input type="text" placeholder="Full Name" value={data.full_name}
                       onChange={e => setData('full_name', e.target.value)} className="border p-2 w-full" />

                <input type="text" placeholder="Phone" value={data.phone}
                       onChange={e => setData('phone', e.target.value)} className="border p-2 w-full" />

                <select value={data.gender} onChange={e => setData('gender', e.target.value)} className="border p-2 w-full">
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                </select>

                <input type="date" value={data.date_of_birth || ''}
                       onChange={e => setData('date_of_birth', e.target.value)} className="border p-2 w-full" />

                <input type="text" placeholder="Country" value={data.country}
                       onChange={e => setData('country', e.target.value)} className="border p-2 w-full" />

                <input type="text" placeholder="Address" value={data.address}
                       onChange={e => setData('address', e.target.value)} className="border p-2 w-full" />

                <input type="password" placeholder="New Password (leave blank to keep current)"
                       value={data.password} onChange={e => setData('password', e.target.value)} className="border p-2 w-full" />

                <input type="file" accept="image/*"
                       onChange={e => setData('profile_picture', e.target.files[0])} className="border p-2 w-full" />

                <button type="submit" disabled={processing}
                        className="bg-orange-500 text-white px-4 mx-2 cursor-pointer py-2 rounded">
                    Save
                </button>
                <Link href="/admin/users" className="bg-green-500 text-white cursor-pointer px-4 py-2 rounded">Cancel</Link>
            </form>
        </AdminLayout>
    );
}
