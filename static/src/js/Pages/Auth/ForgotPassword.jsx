import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { Mail, ArrowRight } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState(null); // 'ok' | 'error'
  const [message, setMessage] = useState('');

  const csrf = typeof document !== 'undefined' ? (document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '') : '';

  const submit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setPending(true); setStatus(null); setMessage('');
    try {
      // Delegate to allauth reset endpoint
      const res = await fetch('/accounts/password/reset/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-XSRF-TOKEN': csrf },
        credentials: 'include',
        body: new URLSearchParams({ email, csrfmiddlewaretoken: csrf }).toString(),
      });
      if (res.ok) {
        setStatus('ok');
        setMessage('Si un compte existe, un email de réinitialisation vous a été envoyé.');
      } else {
        setStatus('error');
        setMessage('Une erreur est survenue.');
      }
    } catch (e) {
      setStatus('error'); setMessage('Erreur réseau.');
    } finally { setPending(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-orange-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="bg-white/80 backdrop-blur-md shadow-xl rounded-2xl p-8 border border-gray-100">
          <a href="/" className="flex items-center justify-center gap-2 mb-4">
            <img src="/static/images/Fichier 11-8.png" alt="LauryBliss" className="h-10 w-10"/>
            <span className="text-xl font-semibold text-gray-800">LauryBliss</span>
          </a>
          <div className="text-center mb-4">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900">Mot de passe oublié</h2>
            <p className="text-sm text-gray-500 mt-1">Recevez un lien de réinitialisation par email</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="email">Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vous@email.com"
                  className="block w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none"
                />
              </div>
            </div>

            <button disabled={!email || pending} type="submit" className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-orange-500 text-white font-medium py-2.5 hover:opacity-95 disabled:opacity-50">
              Envoyer le lien
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {status && (
            <p className={`mt-4 text-sm ${status === 'ok' ? 'text-emerald-600' : 'text-red-600'}`}>{message}</p>
          )}

          <p className="mt-6 text-center text-sm text-gray-600">
            Retour à{' '}<Link href="/accounts/login/" className="text-emerald-600 hover:text-emerald-700 font-medium">la connexion</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

