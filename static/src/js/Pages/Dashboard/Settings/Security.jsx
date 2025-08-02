import React from 'react';
import { Head } from '@inertiajs/react';

export default function Security() {
    return (
        <>
            <Head title="Sécurité du compte" />
            <div className="p-4 mt-20">
                <h1 className="text-2xl font-bold mb-4">Sécurité du compte</h1>
                <p>Paramètres de sécurité, authentification à deux facteurs, etc.</p>
            </div>
        </>
    );
}
