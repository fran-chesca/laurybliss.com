import React from "react";
import AdminLayout from "../../Layouts/AdminLayout.jsx";
import { Link } from "@inertiajs/react";

export default function AccessDenied({ message = "You do not have access to this page.", home_url = "/" }) {
    return (
        <AdminLayout>
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="max-w-xl w-full bg-white rounded-2xl shadow-lg p-8 text-center">
                    <div className="mb-6">
                        <svg className="mx-auto h-16 w-16 text-red-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M6.938 4.938a9 9 0 1110.124 0A9 9 0 016.937 4.938z" />
                        </svg>
                    </div>

                    <h2 className="text-2xl font-semibold text-gray-800 mb-3">Access denied</h2>
                    <p className="text-gray-600 mb-6">{message}</p>

                    <div className="flex justify-center gap-3">
                        <Link
                            href={home_url}
                            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition"
                        >
                            Back to home
                        </Link>

                        <button
                            type="button"
                            onClick={() => window.history.back()}
                            className="bg-gray-100 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-200 transition"
                        >
                            Go back
                        </button>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
