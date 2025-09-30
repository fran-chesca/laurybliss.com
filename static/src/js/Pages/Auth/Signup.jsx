// resources/js/Pages/Auth/Signup.jsx
import React, { useState } from 'react';
import { router, Link } from '@inertiajs/react';
import { User as UserIcon, Mail, Lock, Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function Signup() {
    const [form, setForm] = useState({
        username: '',
        email: '',
        password1: '',
        password2: '',
    });

    const [errors, setErrors] = useState({});
    const [showPwd1, setShowPwd1] = useState(false);
    const [showPwd2, setShowPwd2] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Grab CSRF token from meta (set in layout.html)
        const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';

        router.post('/accounts/signup/', form, {
            headers: {
                // Match settings.CSRF_HEADER_NAME = 'HTTP_X_XSRF_TOKEN'
                'X-XSRF-TOKEN': csrf,
            },
            onError: (errs) => setErrors(errs || {}),
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-orange-50 flex items-center justify-center px-4 py-10">
            <div className="w-full max-w-md">
                <div className="bg-white/80 backdrop-blur-md shadow-xl rounded-2xl p-8 border border-gray-100">
                    <div className="mb-4 flex items-center justify-start">
                        <a href="/" aria-label="Accueil">
                            <img src="/static/images/Fichier 11-8.png" alt="Logo" className="h-10 w-10 sm:h-12 sm:w-12 md:h-14 md:w-14"/>
                        </a>
                    </div>
                    <div className="text-center mb-4">
                        <div className="mx-auto mb-2 h-12 w-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                            <CheckCircle2 className="h-6 w-6" />
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight text-gray-900">Créer un compte</h2>
                        <p className="text-sm text-gray-500 mt-1">Rejoignez la communauté LauryBliss</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="username">Nom d’utilisateur</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <UserIcon className="h-4 w-4 text-gray-400" />
                                </div>
                                <input name="username" id="username" value={form.username} onChange={handleChange} placeholder="Ex: johndoe" className="block w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none" />
                            </div>
                            {errors.username && (
                                <div className="mt-1 text-red-600 text-sm">
                                    {Array.isArray(errors.username) ? errors.username.map((e, i) => (
                                        <div key={i}>{e.message || e}</div>
                                    )) : String(errors.username)}
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="email">Email</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className="h-4 w-4 text-gray-400" />
                                </div>
                                <input name="email" id="email" type="email" value={form.email} onChange={handleChange} placeholder="vous@email.com" className="block w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none" />
                            </div>
                            {errors.email && (
                                <div className="mt-1 text-red-600 text-sm">
                                    {Array.isArray(errors.email) ? errors.email.map((e, i) => (
                                        <div key={i}>{e.message || e}</div>
                                    )) : String(errors.email)}
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="password1">Mot de passe</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-4 w-4 text-gray-400" />
                                </div>
                                <input name="password1" id="password1" type={showPwd1 ? 'text' : 'password'} value={form.password1} onChange={handleChange} placeholder="••••••••" className="block w-full rounded-lg border border-gray-300 pl-10 pr-10 py-2 focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none" />
                                <button type="button" onClick={() => setShowPwd1(v => !v)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600">
                                    {showPwd1 ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                            {errors.password1 && (
                                <div className="mt-1 text-red-600 text-sm">
                                    {Array.isArray(errors.password1) ? errors.password1.map((e, i) => (
                                        <div key={i}>{e.message || e}</div>
                                    )) : String(errors.password1)}
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="password2">Confirmer le mot de passe</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Lock className="h-4 w-4 text-gray-400" />
                                </div>
                                <input name="password2" id="password2" type={showPwd2 ? 'text' : 'password'} value={form.password2} onChange={handleChange} placeholder="••••••••" className="block w-full rounded-lg border border-gray-300 pl-10 pr-10 py-2 focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 outline-none" />
                                <button type="button" onClick={() => setShowPwd2(v => !v)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600">
                                    {showPwd2 ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                            {errors.password2 && (
                                <div className="mt-1 text-red-600 text-sm">
                                    {Array.isArray(errors.password2) ? errors.password2.map((e, i) => (
                                        <div key={i}>{e.message || e}</div>
                                    )) : String(errors.password2)}
                                </div>
                            )}
                        </div>

                        <button type="submit" className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-orange-500 text-white font-medium py-2.5 hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-400">
                            Créer mon compte
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </form>

                    <p className='mt-6 text-center text-sm text-gray-600'>
                        Déjà un compte ?{' '}
                        <Link href="/accounts/login/" className="text-emerald-600 hover:text-emerald-700 font-medium">Se connecter</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
