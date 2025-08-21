import React, { useState, useEffect } from 'react';
import { usePage, Link } from '@inertiajs/react';
import Profile from '../Pages/Dashboard/Profile.jsx';
import Orders from '../Pages/Dashboard/Orders.jsx';
import Wishlist from '../Pages/Dashboard/Wishlist.jsx';
import Wallet from '../Pages/Dashboard/Wallet.jsx';
import Inbox from '../Pages/Dashboard/Inbox.jsx';
import Support from './Dashboard/Support.jsx';
import AssistantAI from './Dashboard/AssistantAI.jsx';
import Comments from './Dashboard/Comments.jsx';

export default function UserDashboardLayout() {
    const { url } = usePage();
    const [activeTab, setActiveTab] = useState();
    const { flash } = usePage().props;

    // Sync tab with URL on load and navigation
    // Sync tab with URL on load and navigation
    useEffect(() => {
        const path = url.split('/').pop().toLowerCase();
        if (['profile', 'orders', 'wishlist', 'wallet', 'inbox', 'support', 'assistant', 'comments', 'password'].includes(path)) {
            setActiveTab(path);
        }
    }, [url]);

    const renderTabContent = () => {
        switch (activeTab) {
            case 'profile':
                return <Profile onNavigate={setActiveTab} />;
            case 'orders':
                return <Orders />;
            case 'wishlist':
                return <Wishlist />;
            case 'wallet':
                return <Wallet />;
            case 'inbox':
                return <Inbox />;
            case 'support':
                return <Support />;
            case 'assistant':
                return <AssistantAI />;
            case 'comments':
                return <Comments />

        }
    };

    return (
        <>
            <div>
                {flash?.success && (
                    <div className="bg-green-100 text-green-800 p-2 rounded mb-4">
                        {flash.success}
                    </div>
                )}
                {/* Rest of dashboard */}
            </div>
            <div className="flex min-h-screen bg-gray-100">
                {/* Sidebar */}
                <aside className="w-64 bg-white shadow-md p-4 flex flex-col">
                    <h2 className="text-xl font-semibold mb-6 text-yellow-600">Mon Compte</h2>
                    <nav className="space-y-2">
                        <a href='/users/profile/' className={`flex items-center w-full text-left px-3 py-2 rounded transition-colors ${activeTab === 'profile'
                            ? 'bg-green-500 text-white'           // Active style
                            : 'hover:bg-gray-200 text-gray-700'   // Inactive style
                        }`}>
                            <i className="fas fa-user mr-2"></i>
                            Informations du profil
                        </a>
                        <a href='/users/orders/' className={`flex items-center w-full text-left px-3 py-2 rounded transition-colors ${activeTab === 'orders'
                            ? 'bg-green-500 text-white'           // Active style
                            : 'hover:bg-gray-200 text-gray-700'   // Inactive style
                        }`}>
                            <i className="fas fa-box mr-2"></i>
                            Ma commande
                        </a>
                        <a href='/users/wishlist/' className={`flex items-center w-full text-left px-3 py-2 rounded transition-colors ${activeTab === 'wishlist'
                            ? 'bg-green-500 text-white'           // Active style
                            : 'hover:bg-gray-200 text-gray-700'   // Inactive style
                        }`}>
                            <i className="fas fa-heart mr-2"></i>
                            Liste de souhaits
                        </a>
                        {/* <button onClick={() => setActiveTab('wallet')} className={`flex items-center w-full text-left px-3 py-2 rounded transition-colors ${activeTab === 'wallet'
                        ? 'bg-green-500 text-white'           // Active style
                        : 'hover:bg-gray-200 text-gray-700'   // Inactive style
                        }`}>
                        <i className="fas fa-wallet mr-2"></i>
                        Mon portefeuille
                    </button> */}
                        <a href='/users/inbox/' className={`flex items-center w-full text-left px-3 py-2 rounded transition-colors ${activeTab === 'inbox'
                            ? 'bg-green-500 text-white'           // Active style
                            : 'hover:bg-gray-200 text-gray-700'   // Inactive style
                        }`}>
                            <i className="fas fa-envelope mr-2"></i>
                            Boîte de réception
                        </a>
                        <a href='/users/support/' className={`flex items-center w-full text-left px-3 py-2 rounded transition-colors ${activeTab === 'support'
                            ? 'bg-green-500 text-white'           // Active style
                            : 'hover:bg-gray-200 text-gray-700'   // Inactive style
                        }`}>
                            <i className="fas fa-headset mr-2"></i>
                            Support Client
                        </a>
                        <a href='/users/assistant' className={`flex items-center w-full text-left px-3 py-2 rounded transition-colors ${activeTab === 'assistant'
                            ? 'bg-green-500 text-white'           // Active style
                            : 'hover:bg-gray-200 text-gray-700'   // Inactive style
                        }`}>
                            <i className="fas fa-robot mr-2"></i>
                            Assistant IA
                        </a>
                        <a href='/users/comments' className={`flex items-center w-full text-left px-3 py-2 rounded transition-colors ${activeTab === 'comments'
                            ? 'bg-green-500 text-white'           // Active style
                            : 'hover:bg-gray-200 text-gray-700'   // Inactive style
                        }`}>
                            <i className="fas fa-comments mr-2"></i>
                            Avis et commentaires
                        </a>
                    </nav>
                    <div className="mt-20">
                        <a
                            href="/"
                            className="block text-center text-sm text-gray-500 hover:text-green-500 transition"
                        >
                            <i className="fas fa-arrow-left mr-10"></i> Retour à l'accueil
                        </a>
                    </div>
                </aside>


                {/* Main Content */}
                <main className="flex-1 p-6">
                    {renderTabContent()}
                </main>
            </div>
        </>
    );
}
