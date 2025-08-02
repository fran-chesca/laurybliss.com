import React from 'react';
import { Head } from '@inertiajs/react';

export default function Notifications() {
    return (
        <>
            <Head title="Notifications" />
            <div className="p-4 mt-20">
                <h1 className="text-2xl font-bold mb-4">Notifications</h1>
                <p>Paramètres de notification (email, SMS, push, etc.)</p>
            </div>
        </>
    );
}
