// static/src/js/Pages/Auth/Login.jsx
import React from 'react';
import { useForm, Link } from '@inertiajs/react';

export default function Login({ errors: serverErrors = {} }) {
    const { data, setData, post, processing, errors: inertiaErrors } = useForm({
        login: '',
        password: '',
    });

    // Merge serverErrors (from props) and inertiaErrors (from Inertia validation)
    const errors = { ...serverErrors, ...inertiaErrors };

    function handleSubmit(e) {
        e.preventDefault();
        post('/accounts/login/', {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            transform: (data) => {
                // convert JS object to URLSearchParams
                return new URLSearchParams(data).toString();
            }
        });
    }

    return (
        <div className="max-w-md mx-auto mt-16 p-6 border rounded">
            <h1 className="text-2xl font-bold mb-4">Log In</h1>

            <form onSubmit={handleSubmit} noValidate>
                {/* Login Field */}
                <div className="mb-4">
                    <input
                        type="text"
                        name="login"
                        placeholder="Email or Username"
                        value={data.login}
                        onChange={(e) => setData('login', e.target.value)}
                        className="w-full p-2 border rounded"
                    />
                    {errors.login && Array.isArray(errors.login) && (
                        <div className="mt-1">
                            {errors.login.map((err, i) => (
                                <p key={i} className="text-red-600 text-sm">{err.message}</p>
                            ))}
                        </div>
                    )}
                </div>

                {/* Password Field */}
                <div className="mb-4">
                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        className="w-full p-2 border rounded"
                    />
                    {errors.password && Array.isArray(errors.password) && (
                        <div className="mt-1">
                            {errors.password.map((err, i) => (
                                <p key={i} className="text-red-600 text-sm">{err.message}</p>
                            ))}
                        </div>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                    {processing ? 'Logging in…' : 'Log In'}
                </button>
            </form>

            <p className="mt-4 text-center text-sm">
                Don’t have an account? <a href="/accounts/signup/" className="text-blue-600">Sign up</a>
            </p>
        </div>
    );
}
