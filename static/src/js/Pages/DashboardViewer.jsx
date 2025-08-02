import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import UserDashboardLayout from './UserDashboardLayout.jsx';

export default function DashboardViewer() {
    const { auth } = usePage().props;
    return (
        <div className='mt-20'>
            <Head title="Viewer Dashboard" />
            <UserDashboardLayout>
            <h1>Welcome, {auth.user.username}</h1>
            <p>You’re a Viewer—browse and buy products here.</p>
            </UserDashboardLayout>
        </div>
    );
}
