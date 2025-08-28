// resources/js/Pages/Auth/EmailSent.jsx
import React from 'react';
import { Link } from '@inertiajs/react';

export default function EmailSent() {
    return (
        <div className="h-screen flex justify-center items-center bg-gray-100">
            <div className="max-w-md w-full p-4 bg-white rounded shadow-md">
                <h2 className="text-2xl font-bold text-center mb-4">Email Sent</h2>
                <p className="text-gray-600 text-center">A password reset link has been sent to your email address.</p>
                <p className="text-gray-600 text-center">If you don't receive the email, please check your spam folder.</p>
                <Link href="/accounts/login/" className="block mt-4 text-center text-blue-600 hover:underline">Back to Login</Link>
            </div>
        </div>

    );
}
