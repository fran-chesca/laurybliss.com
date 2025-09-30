import React from 'react';
import { usePage, Head, Link } from '@inertiajs/react';
import { Mail, Phone, Calendar, MapPin, Shield } from 'lucide-react';
import UserLayout from '../../Layouts/UserLayout.jsx'

export default function Profile() {
  const { auth } = usePage().props;
  const user = auth?.user || {};

  const infoItem = (label, value, Icon) => (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-white/60 border border-gray-100">
      {Icon && <Icon className="w-4 h-4 text-emerald-600" />}
      <span className="text-sm text-gray-500">{label}</span>
      <span className="ml-auto text-sm font-medium text-gray-800">{value || '—'}</span>
    </div>
  );

  return (
    <UserLayout>
      <Head title="Mon profil" />
      <div className="max-w-5xl mx-auto">
        <div className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-2xl shadow-sm p-6 mb-6 flex items-center gap-6">
          <img
            src={user.profile_picture || `https://i.pravatar.cc/120?u=${user.username}`}
            alt="Avatar"
            className="w-20 h-20 rounded-full object-cover border"
          />
          <div className="min-w-0">
            <p className="text-xl font-semibold text-gray-900 truncate">{user.full_name || user.username}</p>
            <p className="text-sm text-gray-600 truncate">{user.email}</p>
            <p className="text-xs text-gray-500">Membre depuis {user.date_joined ? new Date(user.date_joined).toLocaleDateString() : '—'}</p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Link href="/users/profile/edit" className="inline-flex items-center rounded-lg bg-gradient-to-r from-emerald-500 to-orange-500 text-white px-4 py-2 text-sm hover:opacity-95">Modifier</Link>
            <Link href="/users/profile/password" className="inline-flex items-center rounded-lg bg-white border border-gray-200 text-gray-800 px-4 py-2 text-sm hover:bg-gray-50">Mot de passe</Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700">Informations personnelles</h3>
            {infoItem("Nom d'utilisateur", user.username)}
            {infoItem('Nom complet', user.full_name)}
            {infoItem('Email', user.email, Mail)}
            {infoItem('Téléphone', user.phone, Phone)}
            {infoItem('Genre', user.gender)}
            {infoItem('Date de naissance', user.date_of_birth, Calendar)}
            {infoItem('Pays', user.country, MapPin)}
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700">Compte</h3>
            {infoItem('Rôle', user.role || 'Utilisateur', Shield)}
            {infoItem('Statut', (user.is_active ? 'Actif' : 'Inactif'))}
            {infoItem('Dernière connexion', user.last_login ? new Date(user.last_login).toLocaleString() : '—', Calendar)}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/users/settings/privacy" className="inline-flex items-center rounded-lg bg-white border border-gray-200 text-gray-800 px-4 py-2 text-sm hover:bg-gray-50">Confidentialité</Link>
          <Link href="/accounts/logout" className="inline-flex items-center rounded-lg bg-red-500 text-white px-4 py-2 text-sm hover:bg-red-600">Se déconnecter</Link>
        </div>
      </div>
    </UserLayout>
  );
}

