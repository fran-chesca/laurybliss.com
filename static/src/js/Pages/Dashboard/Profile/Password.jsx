import React, { useState, useEffect } from 'react';
import { Head, useForm, usePage, Link } from '@inertiajs/react';
import UserLayout from '../../../Layouts/UserLayout.jsx'

export default function Password() {
    const { data, setData, post, processing, errors, setError, clearErrors } = useForm({
        current_password: '',
        new_password: '',
        confirm_password: '',
    });
    const { url } = usePage();
    const [activeTab, setActiveTab] = useState('profile');

    // List of valid tabs
    const tabs = ['profile', 'orders', 'wishlist', 'inbox', 'support', 'assistant', 'comments', 'password'];

    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const { flash = {} } = usePage().props;

    const handleSubmit = (e) => {
        e.preventDefault();

        clearErrors();

        if (data.new_password !== data.confirm_password) {
            setError('confirm_password', 'Les nouveaux mots de passe ne correspondent pas.');
            return;
        }

        if (data.new_password === data.current_password) {
            setError('new_password', 'Le nouveau mot de passe ne peut pas être identique à l’actuel.');
            return;
        }

        post('/users/profile/update-password', {
            onSuccess: () => {
                setData({
                    current_password: '',
                    new_password: '',
                    confirm_password: '',
                });
            }
        });
    };

    // Sync activeTab with current URL
    useEffect(() => {
        const path = url.split('/').filter(Boolean).pop(); // Get last non-empty part
        const currentTab = tabs.find(tab => path?.toLowerCase().includes(tab));
        if (currentTab) {
            setActiveTab(currentTab);
        }
    }, [url, tabs]);

    return (
        <UserLayout>
            {flash?.success && (
                <div className="bg-green-100 text-green-800 p-2 rounded mb-4">
                    {flash.success}
                </div>
            )}
            <div className="flex min-h-screen bg-gray-100">
                {/* Sidebar */}

                {/* Main Content */}
                <main className="flex-1 p-6">
                    <Head title="Modifier le mot de passe" />
                    <div className="p-6 mt-20 max-w-2xl mx-auto bg-white rounded shadow">
                        <h1 className="text-2xl font-bold mb-6">Modifier le mot de passe</h1>

                        {flash.success && (
                            <div className="mb-4 p-3 rounded bg-green-100 text-green-800">
                                {flash.success}
                            </div>
                        )}
                        {flash.error && (
                            <div className="mb-4 p-3 rounded bg-red-100 text-red-800">
                                {flash.error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Current Password */}
                            <div className="mb-4 relative">
                                <label className="block text-gray-700">Mot de passe actuel</label>
                                <div className="relative">
                                    <input
                                        type={showCurrent ? 'text' : 'password'}
                                        value={data.current_password}
                                        onChange={(e) => setData('current_password', e.target.value)}
                                        className="w-full px-3 py-2 border rounded pr-10"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrent(!showCurrent)}
                                        className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-600 hover:text-gray-800"
                                    >
                                        <i className={`fas ${showCurrent ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                    </button>
                                </div>
                                {errors.current_password && (
                                    <div className="text-red-500 text-sm mt-1">{errors.current_password}</div>
                                )}
                            </div>

                            {/* New Password */}
                            <div className="mb-4 relative">
                                <label className="block text-gray-700">Nouveau mot de passe</label>
                                <div className="relative">
                                    <input
                                        type={showNew ? 'text' : 'password'}
                                        value={data.new_password}
                                        onChange={(e) => setData('new_password', e.target.value)}
                                        className="w-full px-3 py-2 border rounded pr-10"
                                        required
                                        minLength={8}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNew(!showNew)}
                                        className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-600 hover:text-gray-800"
                                    >
                                        <i className={`fas ${showNew ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                    </button>
                                </div>
                                {errors.new_password && (
                                    <div className="text-red-500 text-sm mt-1">{errors.new_password}</div>
                                )}
                            </div>

                            {/* Confirm Password */}
                            <div className="mb-4 relative">
                                <label className="block text-gray-700">Confirmer le nouveau mot de passe</label>
                                <div className="relative">
                                    <input
                                        type={showConfirm ? 'text' : 'password'}
                                        value={data.confirm_password}
                                        onChange={(e) => setData('confirm_password', e.target.value)}
                                        className="w-full px-3 py-2 border rounded pr-10"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirm(!showConfirm)}
                                        className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-600 hover:text-gray-800"
                                    >
                                        <i className={`fas ${showConfirm ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                    </button>
                                </div>
                                {errors.confirm_password && (
                                    <div className="text-red-500 text-sm mt-1">{errors.confirm_password}</div>
                                )}
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-500 disabled:opacity-50 w-full"
                            >
                                {processing ? 'Enregistrement...' : 'Enregistrer'}
                            </button>
                        </form>
                    </div>
                </main>
            </div>
        </UserLayout>
    );
}
