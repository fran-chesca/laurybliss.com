// resources/js/Pages/Auth/EmailSent.jsx
import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { Mail, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function EmailSent() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(null); // 'ok' | 'error'
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);

  const csrf = typeof document !== 'undefined' ? (document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '') : '';

  const resend = async (e) => {
    e.preventDefault();
    if (!email) return;
    setPending(true);
    setStatus(null);
    setMessage('');
    try {
      const res = await fetch('/accounts/resend-confirmation/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-XSRF-TOKEN': csrf },
        credentials: 'include',
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus('ok');
        setMessage(data.alreadyVerified ? 'Adresse déjà vérifiée.' : 'Email de vérification renvoyé.');
      } else {
        setStatus('error');
        setMessage(data?.error || 'Une erreur est survenue.');
      }
    } catch (err) {
      setStatus('error');
      setMessage('Erreur réseau.');
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-orange-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="bg-white/80 backdrop-blur-md shadow-xl rounded-2xl p-8 border border-gray-100">
          <div className="text-center mb-6">
            <div className="mx-auto mb-2 h-12 w-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900">Vérifiez votre email</h2>
            <p className="text-sm text-gray-500 mt-1">Cliquez sur le lien reçu pour confirmer votre compte.</p>
          </div>

          <div className="space-y-4">
            <form onSubmit={resend} className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">Renvoyer le mail de vérification</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="email"
                  placeholder="votre@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-lg border border-gray-300 pl-10 pr-28 py-2 focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none"
                />
                <button disabled={pending || !email} className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-2 rounded-md bg-emerald-500 text-white px-3 py-1.5 text-sm hover:opacity-95 disabled:opacity-50">
                  <RefreshCw className="h-4 w-4" /> Renvoyer
                </button>
              </div>
            </form>

            {status && (
              <p className={`text-sm ${status === 'ok' ? 'text-emerald-600' : 'text-red-600'}`}>{message}</p>
            )}

            <Link href="/accounts/login/" className="block text-center text-emerald-600 hover:text-emerald-700 mt-2">Retour à la connexion</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
