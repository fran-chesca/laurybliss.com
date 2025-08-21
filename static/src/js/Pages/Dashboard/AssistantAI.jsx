import React, {useState} from 'react'
import { Head,usePage } from '@inertiajs/react';
import UserLayout from '../../Layouts/UserLayout.jsx'

export default function AssistantAI() {

  const { flash, auth } = usePage().props;
  const [activeTab, setActiveTab] = useState();

  return (
    <UserLayout>
      {flash?.success && (
        <div className="bg-green-100 text-green-800 p-2 rounded mb-4">
          {flash.success}
        </div>
      )}
      <div className="flex min-h-screen bg-gray-100">
        {/* Sidebar */}
        {/* Main Content */}
        <main className="flex-1 p-6">
          <Head title="Assistant AI " />
          <div className="p-4 mt-20">
            <h1 className="text-2xl font-bold">Assistant AI</h1>
            <p>Indisponible.</p>
          </div>
        </main>
      </div>
    </UserLayout>
  )
}
