import React, { useState } from 'react';
import Profile from '../Pages/Dashboard/Profile.jsx';
import Orders from '../Pages/Dashboard/Orders.jsx';
import Wishlist from '../Pages/Dashboard/Wishlist.jsx';
import Wallet from '../Pages/Dashboard/Wallet.jsx';
import Inbox from '../Pages/Dashboard/Inbox.jsx';
import Support from './Dashboard/Support.jsx';
import AssistantAI from './Dashboard/AssistantAI.jsx';
import Comments from './Dashboard/Comments.jsx';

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
                    <button onClick={() => setActiveTab('profile')} className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
                        <i className="fas fa-user mr-2"></i>
                        Informations du profil
                    </button>
                    <button onClick={() => setActiveTab('orders')} className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
                        <i className="fas fa-box mr-2"></i>
                        Ma commande
                    </button>
                    <button onClick={() => setActiveTab('wishlist')} className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
                        <i className="fas fa-heart mr-2"></i>
                        Liste de souhaits
                    </button>
                    <button onClick={() => setActiveTab('wallet')} className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
                        <i className="fas fa-wallet mr-2"></i>
                        Mon portefeuille
                    </button>
                    <button onClick={() => setActiveTab('inbox')} className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
                        <i className="fas fa-envelope mr-2"></i>
                        Boîte de réception
                    </button>
                    <button onClick={() => setActiveTab('support')} className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
                        <i className="fas fa-headset mr-2"></i>
                        Support Client
                    </button>
                    <button onClick={() => setActiveTab('assistant')} className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
                        <i className="fas fa-robot mr-2"></i>
                        Assistant IA
                    </button>
                    <button onClick={() => setActiveTab('comments')} className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
                        <i className="fas fa-comments mr-2"></i>
                        Avis et commentaires
                    </button>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-6">
                {renderTabContent()}
            </main>
        </div>
    );
}
