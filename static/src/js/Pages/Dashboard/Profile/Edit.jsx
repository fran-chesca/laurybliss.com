import React, { useState, useEffect } from 'react';
import { useForm, Head, usePage, Link } from '@inertiajs/react';
import UserLayout from '../../../Layouts/UserLayout.jsx'

export default function Edit({ onNavigate }) {
    const { auth, flash } = usePage().props;
    const user = auth?.user || {};
    const { url } = usePage();
    const [activeTab, setActiveTab] = useState('profile');

    // List of valid tabs
    const tabs = ['profile', 'orders', 'wishlist', 'inbox', 'support', 'assistant', 'comments', 'password'];

    const { data, setData, post, processing, errors } = useForm({
        username: user.username || '',
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        phone: user.phone || '',
        gender: user.gender || '',
        date_of_birth: user.date_of_birth || '',
        country: user.country || '',
        profile_picture: null,
    });

    // Sync activeTab with current URL
    useEffect(() => {
        const path = url.split('/').filter(Boolean).pop(); // Get last non-empty part
        const currentTab = tabs.find(tab => path?.toLowerCase().includes(tab));
        if (currentTab) {
            setActiveTab(currentTab);
        }
    }, [url, tabs]);

    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append('username', data.username);
        formData.append('first_name', data.first_name);
        formData.append('last_name', data.last_name);
        formData.append('email', data.email);
        formData.append('phone', data.phone);
        formData.append('gender', data.gender);
        formData.append('date_of_birth', data.date_of_birth);
        formData.append('country', data.country);
        if (data.profile_picture) {
            formData.append('profile_picture', data.profile_picture);
        }

        // Use Inertia's post with FormData
        post('/users/profile/update/', {
            data: formData,
            forceFormData: true, // ← Critical: forces Inertia to use FormData
            onSuccess: () => {
                // Optionally show success or navigate
            },
            onError: (errors) => {
                console.error("Errors:", errors);
            }
        });
    };

    return (
        <UserLayout>
            {
                flash?.success && (
                    <div className="bg-green-100 text-green-700 p-2 rounded">
                        {flash.success}
                    </div>
                )
            }
            <div className="flex min-h-screen bg-gray-100">
                {/* Sidebar */}
                {/* Main Content */}
                <main className="flex-1 p-6">
                    <Head title="Modifier le profil" />
                    <div className="p-6 mt-0 max-w-4xl mx-auto bg-white rounded shadow">
                        <h1 className="text-2xl font-bold mb-6">Modifier le profil</h1>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Profile Picture */}
                            <div>
                                <label className="block font-medium mb-1">Photo de profil</label>
                                <div className="flex items-center gap-4">
                                    <img
                                        src={
                                            data.profile_picture
                                                ? URL.createObjectURL(data.profile_picture)
                                                : user.profile_picture || '/default-avatar.png'
                                        }
                                        alt="Preview"
                                        className="w-20 h-20 rounded-full object-cover border"
                                    />
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => setData('profile_picture', e.target.files[0])}
                                    />
                                </div>
                                {errors.profile_picture && (
                                    <div className="text-red-500 text-sm">{errors.profile_picture}</div>
                                )}
                            </div>

                            {/* Name */}
                            <div>
                                <label className="block font-medium mb-1">Nom</label>
                                <input
                                    type="text"
                                    value={data.username}
                                    onChange={(e) => setData('username', e.target.value)}
                                    className="border rounded w-full p-2"
                                />
                                {errors.username && (
                                    <div className="text-red-500 text-sm">{errors.username}</div>
                                )}
                            </div>
                            {/* First Name */}
                            <div>
                                <label className="block font-medium mb-1">Prénom</label>
                                <input
                                    type="text"
                                    value={data.first_name}
                                    onChange={(e) => setData('first_name', e.target.value)}
                                    className="border rounded w-full p-2"
                                />
                                {errors.first_name && (
                                    <div className="text-red-500 text-sm">{errors.first_name}</div>
                                )}
                            </div>

                            {/* Last Name */}
                            <div>
                                <label className="block font-medium mb-1">Nom de famille</label>
                                <input
                                    type="text"
                                    value={data.last_name}
                                    onChange={(e) => setData('last_name', e.target.value)}
                                    className="border rounded w-full p-2"
                                />
                                {errors.last_name && (
                                    <div className="text-red-500 text-sm">{errors.last_name}</div>
                                )}
                            </div>

                            {/* email*/}
                            <div>
                                <label className="block font-medium mb-1">Email</label>
                                <input
                                    type="text"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="border rounded w-full p-2"
                                />
                                {errors.email && (
                                    <div className="text-red-500 text-sm">{errors.email}</div>
                                )}
                            </div>

                            {/* Phone */}
                            <div>
                                <label className="block font-medium mb-1">Téléphone</label>
                                <input
                                    type="text"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    className="border rounded w-full p-2"
                                />
                                {errors.phone && (
                                    <div className="text-red-500 text-sm">{errors.phone}</div>
                                )}
                            </div>

                            {/* Gender */}
                            <div>
                                <label className="block font-medium mb-1">Genre</label>
                                <select
                                    value={data.gender}
                                    onChange={(e) => setData('gender', e.target.value)}
                                    className="border rounded w-full p-2"
                                >
                                    <option value="">Sélectionner</option>
                                    <option value="Male">Homme</option>
                                    <option value="Female">Femme</option>
                                    <option value="Other">Autre</option>
                                </select>
                                {errors.gender && (
                                    <div className="text-red-500 text-sm">{errors.gender}</div>
                                )}
                            </div>

                            {/* Date of Birth */}
                            <div>
                                <label className="block font-medium mb-1">Date de naissance</label>
                                <input
                                    type="date"
                                    value={data.date_of_birth}
                                    onChange={(e) => setData('date_of_birth', e.target.value)}
                                    className="border rounded w-full p-2"
                                />
                                {errors.date_of_birth && (
                                    <div className="text-red-500 text-sm">{errors.date_of_birth}</div>
                                )}
                            </div>

                            {/* Country */}
                            <div>
                                <label className="block font-medium mb-1">Pays</label>
                                <input
                                    type="text"
                                    value={data.country}
                                    onChange={(e) => setData('country', e.target.value)}
                                    className="border rounded w-full p-2"
                                />
                                {errors.country && (
                                    <div className="text-red-500 text-sm">{errors.country}</div>
                                )}
                            </div>

                            {/* Buttons */}
                            <div className="flex gap-4">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-500"
                                >
                                    {processing ? 'Enregistrement...' : 'Enregistrer'}
                                </button>
                                <Link
                                    type="button"
                                    href="/users/profile"

                                    className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
                                >
                                    Annuler
                                </Link>
                            </div>
                        </form>
                    </div>
                </main>
            </div>
        </UserLayout>
    );
}
