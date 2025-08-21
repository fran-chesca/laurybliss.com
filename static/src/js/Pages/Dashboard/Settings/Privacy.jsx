import React, { useState, useEffect } from 'react';
import { Head, router, usePage } from '@inertiajs/react';

export default function Privacy() {
    const [isSaving, setIsSaving] = useState(false);
    const { flash = {} } = usePage().props;
    const [showFlash, setShowFlash] = useState(Boolean(flash.success || flash.warning));
    const [form, setForm] = useState({
        profile_visible_to: 'everyone', // 'everyone', 'members', 'none'
        show_email: false,
        show_phone: false,
        allow_tracking: true,
        allow_personalization: true,
        index_in_search: true,
    });


    useEffect(() => {
        if (showFlash) {
            const timer = setTimeout(() => setShowFlash(false), 2000);
            return () => clearTimeout(timer);
        }
    }, [showFlash]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const doDelete = (e) => {
        e.preventDefault();
        if (deleteMode === "delete") {
                router.delete('/dashboard/settings/privacy/delete/');
        }
        // You can add deactivate logic if needed
        setShowConfirm(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsSaving(true);

        // Send to your Django backend
        router.post('/dashboard/settings/privacy/', form, {
            onSuccess: () => setIsSaving(false),
            onError: () => setIsSaving(false),
        });
    };

    const [showConfirm, setShowConfirm] = useState(false);
    const [deleteMode, setDeleteMode] = useState("deactivate"); // 'deactivate' | 'delete'




    // ✅ Fix 1: Correct way to download data
    const handleDownloadData = async () => {
        try {
            // ✅ Use direct URL instead of route()
            const response = await fetch('/dashboard/settings/privacy/download/', {
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    // Optional: include CSRF token if needed
                    // 'X-CSRFToken': document.querySelector('[name=csrfmiddlewaretoken]').value,
                },
            });

            if (!response.ok) throw new Error("Download failed");

            const data = await response.json();
            const blob = new Blob([JSON.stringify(data, null, 2)], {
                type: 'application/json',
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'mes_donnees_laurybliss.json';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a); // Clean up
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Download error:", error);
            alert("Erreur lors du téléchargement des données.");
        }
    };


    const handleDeleteAccountClick = () => {
        setDeleteMode("delete"); // Set action to delete
        setShowConfirm(true);   // Show modal
    };

    return (
        <>
            <Head title="Paramètres de Confidentialité" />
            <div className="p-6 mt-0 max-w-7xl mx-auto bg-white rounded shadow">
                <h1 className="text-2xl font-bold mb-2">Confidentialité</h1>
                <p className="text-gray-600 mb-6">Gérez qui peut voir vos informations et comment vos données sont utilisées.</p>

                {flash.success && (
                    <div className="mb-4 p-3 rounded bg-green-100 text-green-800">{flash.success}</div>
                )}
                {flash.warning && (
                    <div className="mb-4 p-3 rounded bg-yellow-100 text-yellow-800">{flash.warning}</div>
                )}

                <form onSubmit={handleSubmit} className="space-y-8">

                    {/* Profile Visibility */}
                    <section>
                        <h2 className="text-lg font-semibold mb-3">Visibilité du profil</h2>
                        <p className="text-sm text-gray-500 mb-3">Contrôlez qui peut voir votre profil.</p>
                        <div className="space-y-2">
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="profile_visible_to"
                                    value="everyone"
                                    checked={form.profile_visible_to === 'everyone'}
                                    onChange={handleChange}
                                    className="mr-2 w-5 h-5 rounded-full border-2 border-yellow-400 appearance-none custom-radio"
                                />
                                <span>Tout le monde (public)</span>
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="profile_visible_to"
                                    value="members"
                                    checked={form.profile_visible_to === 'members'}
                                    onChange={handleChange}
                                    className="mr-2 w-5 h-5 rounded-full border-2 border-yellow-400 appearance-none custom-radio"
                                />
                                <span>Utilisateurs enregistrés uniquement</span>
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    name="profile_visible_to"
                                    value="none"
                                    checked={form.profile_visible_to === 'none'}
                                    onChange={handleChange}
                                    className="mr-2 w-5 h-5 rounded-full border-2 border-yellow-400 appearance-none custom-radio"
                                />
                                <span>Personne (profil privé)</span>
                            </label>
                        </div>
                    </section>

                    {/* Contact Info Visibility */}
                    <section>
                        <h2 className="text-lg font-semibold mb-3">Informations de contact</h2>
                        <div className="space-y-2">
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    name="show_email"
                                    checked={form.show_email}
                                    onChange={handleChange}
                                    className="mr-2 w-5 h-5 border-2 border-yellow-400 rounded appearance-none custom-checkbox"
                                />
                                <span>Montrer mon email aux autres utilisateurs</span>
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    name="show_phone"
                                    checked={form.show_phone}
                                    onChange={handleChange}
                                    className="mr-2 w-5 h-5 border-2 border-yellow-400 rounded appearance-none custom-checkbox"
                                />
                                <span>Montrer mon numéro de téléphone aux services de livraison</span>
                            </label>
                        </div>
                    </section>

                    {/* Tracking & Personalization */}
                    <section>
                        <h2 className="text-lg font-semibold mb-3">Suivi et personnalisation</h2>
                        <div className="space-y-2">
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    name="allow_tracking"
                                    checked={form.allow_tracking}
                                    onChange={handleChange}
                                    className="mr-2 w-5 h-5 border-2 border-yellow-400 rounded appearance-none custom-checkbox"
                                />
                                <span>Autoriser le suivi des activités (analytique)</span>
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    name="allow_personalization"
                                    checked={form.allow_personalization}
                                    onChange={handleChange}
                                    className="mr-2 w-5 h-5 border-2 border-yellow-400 rounded appearance-none custom-checkbox"
                                />
                                <span>Utiliser mes données pour personnaliser les recommandations</span>
                            </label>
                        </div>
                    </section>

                    {/* Search Indexing */}
                    <section>
                        <h2 className="text-lg font-semibold mb-3">Moteur de recherche</h2>
                        <label className="flex items-center">
                            <input
                                type="checkbox"
                                name="index_in_search"
                                checked={form.index_in_search}
                                onChange={handleChange}
                                className="mr-2 w-5 h-5 border-2 border-yellow-400 rounded appearance-none custom-checkbox"
                            />
                            <span>Inclure mon profil dans les résultats de recherche du site</span>
                        </label>
                    </section>

                    {/* Save Button */}
                    <div>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-500 disabled:opacity-50"
                        >
                            {isSaving ? 'Enregistrement...' : 'Enregistrer les modifications'}
                        </button>
                    </div>
                </form>

                <hr className="my-8" />

                {/* Data Management */}
                <section className="space-y-6">
                    <h2 className="text-lg font-semibold">Gestion des données</h2>

                    <div>
                        <h3 className="font-medium">Télécharger mes données</h3>
                        <p className="text-sm text-gray-500 mb-2">Obtenez une copie de toutes vos données personnelles stockées.</p>
                        <button
                            onClick={handleDownloadData}
                            className="text-green-600 hover:underline text-sm"
                        >
                            Télécharger mes données
                        </button>
                    </div>

                    <div>
                        <h3 className="font-medium text-red-600">Supprimer mon compte</h3>
                        <p className="text-sm text-gray-500 mb-2">
                            Supprime définitivement votre compte et toutes vos données. Cette action est irréversible.
                        </p>
                        <button
                            onClick={handleDeleteAccountClick}
                            className="text-red-600 hover:underline text-sm"
                        >
                            Demander la suppression du compte
                        </button>
                    </div>
                </section>

                {/* Modal */}
                {showConfirm && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center">
                        <div className="absolute inset-0 bg-black opacity-40" onClick={() => setShowConfirm(false)} />
                        <div className="bg-white rounded p-6 z-60 w-full max-w-lg">
                            <h4 className="text-xl font-bold mb-3">
                                {deleteMode === "delete" ? "Supprimer définitivement" : "Désactiver le compte"}
                            </h4>
                            <p className="mb-4 text-gray-700">
                                {deleteMode === "delete"
                                    ? "Cette action est irréversible. Toutes vos données seront supprimées. Voulez-vous continuer ?"
                                    : "Votre compte sera désactivé. Vous pourrez contacter le support pour le réactiver."}
                            </p>

                            <div className="flex justify-end gap-3">
                                <button onClick={() => setShowConfirm(false)} className="px-4 py-2 rounded border">
                                    Annuler
                                </button>
                                <form onSubmit={doDelete}>
                                    <button type="submit" className={`px-4 py-2 rounded text-white ${deleteMode === "delete" ? "bg-red-600 hover:bg-red-700" : "bg-yellow-500 hover:bg-yellow-600"}`}>
                                        {deleteMode === "delete" ? "Oui, supprimer" : "Oui, désactiver"}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}