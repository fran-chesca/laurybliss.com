import React, { useState } from 'react';
import { Head, usePage, Link } from '@inertiajs/react';


export default function Profile() {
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
          <Head title="Informations du profil" />
          <div className="p-6 mt-20 max-w-4xl mx-auto bg-white rounded shadow">
            <h1 className="text-2xl font-bold mb-6">Informations du profil</h1>

            {/* Profile Overview */}
            <div className="flex items-center gap-6 mb-6">
              <img
                  src={user.profile_picture || '/default-avatar.png'}
                  alt="Profile"
                  className="w-20 h-20 rounded-full object-cover border"
              />
              <div>
                <p className="text-xl font-semibold">{user.full_name || user.username}</p>
                <p className="text-gray-600">{user.email}</p>
                <p className="text-sm text-gray-500">Membre depuis: {new Date(user.date_joined).toLocaleDateString()}</p>
              </div>
              <Link href="/dashboard/profile/edit" className="ml-auto bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                Modifier le profil
              </Link>
            </div>

            {/* Personal Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h2 className="font-semibold mb-2">Informations personnelles</h2>
                <ul className="text-gray-700 space-y-1">
                  <li>Nom d'utilisateur: <span className="font-medium">{user.username}</span></li>
                  <li>Nom complet: <span className="font-medium">{user.full_name || '—'}</span></li>
                  <li>Email: <span className="font-medium">{user.email}</span></li>
                  <li>Téléphone: <span className="font-medium">{user.phone || '—'}</span></li>
                  <li>Genre: <span className="font-medium">{user.gender || '—'}</span></li>
                  <li>Date de naissance: <span className="font-medium">{user.date_of_birth || '—'}</span></li>
                  <li>Pays: <span className="font-medium">{user.country || '—'}</span></li>
                </ul>
              </div>

              {/* Account Information */}
              <div>
                <h2 className="font-semibold mb-2">Paramètres du compte</h2>
                <ul className="text-gray-700 space-y-1">
                  <li>Type de compte: <span className="font-medium">{user.role || 'Utilisateur'}</span></li>
                  <li>Status: <span className="font-medium">{user.status || 'Actif'}</span></li>
                  <li>Dernière connexion: <span className="font-medium">{new Date(user.last_login).toLocaleString()}</span></li>
                </ul>
              </div>
            </div>

            {/* Settings Links */}
            <div className="mt-6 border-t pt-4 flex gap-4 flex-wrap">
              <Link href="/dashboard/profile/password" className="text-blue-600 hover:underline">
                Modifier le mot de passe
              </Link>
              <Link href="/dashboard/settings/notifications" className="text-blue-600 hover:underline">
                Notifications
              </Link>
              <Link href="/dashboard/settings/privacy" className="text-blue-600 hover:underline">
                Confidentialité
              </Link>
              <Link href="/dashboard/settings/security" className="text-blue-600 hover:underline">
                Sécurité du compte
              </Link>
            </div>
          </div>
        </main>
      </div>
  );
}

