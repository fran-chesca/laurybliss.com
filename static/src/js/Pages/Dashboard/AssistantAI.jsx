import React, { useState } from 'react';
import { Head, usePage, Link } from '@inertiajs/react';


export default function AssistantAI() {
    const { auth } = usePage().props;
    const user = auth?.user || {};
    const [activeTab, setActiveTab] = useState('Profile');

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
                <Head title="Assistant AI " />
                <div className="p-4 mt-20">
                    <h1 className="text-2xl font-bold">Assistant AI</h1>
                    <p>Indisponible.</p>
                </div>
            </main>
        </div>
    );
}

