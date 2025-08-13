import React, { useState } from 'react';
import Profile from '../Pages/Dashboard/Profile.jsx';
import Orders from '../Pages/Dashboard/Orders.jsx';
import Wishlist from './Dashboard/Wishlist.jsx';
import Wallet from '../Pages/Dashboard/Wallet.jsx';
import Inbox from '../Pages/Dashboard/Inbox.jsx';
import Support from './Dashboard/Support.jsx';
import AssistantAI from './Dashboard/AssistantAI.jsx';
import Comments from './Dashboard/Comments.jsx';
import { Link } from '@inertiajs/react';


export default function UserDashboardLayout() {
    const [activeTab, setActiveTab] = useState('Profile');

    const renderTabContent = () => {
        switch (activeTab) {
            case 'profile':
                return <Profile />;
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
            default:
                return <Profile />;
        }
    };

    return (
        <div className="flex min-h-screen bg-gray-100">
            {/* Sidebar */}
            <aside className="w-64 bg-white shadow-md p-4">
                <h2 className="text-xl font-semibold mb-6">Mon Compte</h2>
                <nav className="space-y-2">
                    <Link href="/dashboard/profile" className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
                        <i className="fas fa-user mr-2"></i>
                        Informations du profil
                    </Link>
                    <Link href="/dashboard/orders" className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
                        <i className="fas fa-box mr-2"></i>
                        Ma commande
                    </Link>
                    <Link
                        href="/dashboard/wishlist"
                        className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded"
                    >
                        <i className="fas fa-heart mr-2" />
                        Liste de souhaits
                    </Link>
                    <Link href="/dashboard/wallet" className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
                        <i className="fas fa-wallet mr-2"></i>
                        Mon portefeuille
                    </Link>
                    <Link href="/dashboard/inbox" className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
                        <i className="fas fa-envelope mr-2"></i>
                        Boîte de réception
                    </Link>
                    <Link href="/dashboard/support" className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
                        <i className="fas fa-headset mr-2"></i>
                        Support Client
                    </Link>
                    <Link href="/dashboard/assistant" className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
                        <i className="fas fa-robot mr-2"></i>
                        Assistant IA
                    </Link>
                    <Link href="/dashboard/comments" className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
                        <i className="fas fa-comments mr-2"></i>
                        Avis et commentaires
                    </Link>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-6">
                {renderTabContent()}
            </main>
        </div>
    );
}
