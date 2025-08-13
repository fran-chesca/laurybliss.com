// resources/js/Pages/Auth/EmailSent.jsx
import React from 'react';

export default function EmailSent() {
    return (
        <div className="max-w-md mx-auto p-6 text-center">
            <h2 className="text-2xl mb-4">Check Your Email</h2>
            <p>
                A confirmation link has been sent to the address you provided.
                Please click it to verify your email before logging in.
            </p>
        </div>
    );
}
