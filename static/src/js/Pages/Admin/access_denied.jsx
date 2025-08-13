import React from "react";
import AdminLayout from "../../Layouts/AdminLayout.jsx";
import { Inertia } from "@inertiajs/inertia";

export default function access_denied() {
    return (
        <AdminLayout>
            <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
                <h1 className="text-4xl font-bold text-red-600 mb-4">Access Denied</h1>
                <p className="text-lg text-gray-700 mb-6">
                    You do not have permission to access this page.
                </p>
            </div>
        </AdminLayout>
    );
}
