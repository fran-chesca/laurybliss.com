import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function Login() {
  const { errors } = usePage().props;

  const searchParams = new URLSearchParams(window.location.search);
  const nextUrl = searchParams.get('next') || '/';

  const [form, setForm] = useState({ login: '', password: '', next: nextUrl });
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
    router.post('/accounts/login/', form, {
      headers: { 'X-XSRF-TOKEN': csrf },
      onSuccess: () => router.get(nextUrl, { replace: true, preserveState: false }),
      onError: () => {},
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-orange-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="bg-white/80 backdrop-blur-md shadow-xl rounded-2xl p-8 border border-gray-100 relative">
          <div className="mb-4 flex items-center justify-start">
            <a href="/" aria-label="Accueil">
              <img src="/static/images/Fichier 11-8.png" alt="Logo" className="h-10 w-10 sm:h-12 sm:w-12 md:h-14 md:w-14"/>
            </a>
          </div>
          <div className="text-center mb-4">
            <div className="mx-auto mb-2 h-12 w-12 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900">Se connecter</h2>
            <p className="text-sm text-gray-500 mt-1">Ravi de vous revoir</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="hidden" name="next" value={nextUrl} />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="login">Email ou nom d’utilisateur</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  name="login"
                  id="login"
                  placeholder="votre@email.com"
                  value={form.login}
                  onChange={handleChange}
                  className="block w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none"
                />
              </div>
              {errors?.login && <p className="mt-1 text-sm text-red-600">{errors.login[0]?.message || String(errors.login)}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="password">Mot de passe</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  id="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  className="block w-full rounded-lg border border-gray-300 pl-10 pr-10 py-2 focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none"
                />
                <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors?.password && <p className="mt-1 text-sm text-red-600">{errors.password[0]?.message || String(errors.password)}</p>}
            </div>

            <div className="flex items-center justify-between text-sm">
              <div className="text-gray-500"></div>
              <Link href="/accounts/password/forgot/" className="text-emerald-600 hover:text-emerald-700">Mot de passe oublié ?</Link>
            </div>

            <button type="submit" className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-orange-500 text-white font-medium py-2.5 hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-400">
              Se connecter
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Pas de compte ?{' '}
            <Link className="text-emerald-600 hover:text-emerald-700 font-medium" href="/accounts/signup/">Créer un compte</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
