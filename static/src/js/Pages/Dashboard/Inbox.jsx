// src/js/Pages/Dashboard/Inbox.jsx
import React, { useState, useEffect } from 'react';
import { Head, router, usePage, Link } from '@inertiajs/react';
import UserLayout from '../../Layouts/UserLayout.jsx'
export default function Inbox({ messages = [], notifications = [], currentUser }) {
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [newMessage, setNewMessage] = useState({ recipient: '', subject: '', body: '' });
  const { url } = usePage();
  const [activeTab, setActiveTab] = useState();
  const { flash } = usePage().props;

  const tabs = ['profile', 'orders', 'wishlist', 'inbox', 'support', 'assistant', 'comments', 'password'];


  // Sync activeTab with current URL
  useEffect(() => {
    const path = url.split('/').filter(Boolean).pop(); // Get last non-empty part
    const currentTab = tabs.find(tab => path?.toLowerCase().includes(tab));
    if (currentTab) {
      setActiveTab(currentTab);
    }
  }, [url, tabs]);

  const handleSelectMessage = (message) => {
    setSelectedMessage(message);
    // Optionally mark as read
    if (!message.is_read) {
      router.post(`/dashboard/inbox/mark-read/${message.id}`);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    router.post('/dashboard/inbox/send', newMessage);
    setNewMessage({ recipient: '', subject: '', body: '' });
  };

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
          <Head title="Boîte de réception" />
          <div className="p-4 mt-10">
            <h1 className="text-2xl font-bold mb-4">📬 Boîte de réception</h1>

            {/* Notifications Panel */}
            <div className="mb-6 bg-yellow-50 p-3 rounded">
              <h2 className="text-lg font-semibold mb-2">🔔 Notifications</h2>
              {notifications.length === 0 ? (
                <p>Aucune notification.</p>
              ) : (
                <ul className="list-disc ml-5">
                  {notifications.map((note) => (
                    <li key={note.id}>{note.message}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Message List */}
              <div className="col-span-1 bg-white shadow p-4 rounded">
                <h2 className="text-lg font-semibold mb-2">📥 Messages</h2>
                {messages.length === 0 ? (
                  <p>Pas de messages</p>
                ) : (
                  <ul className="divide-y">
                    {messages.map((msg) => (
                      <li
                        key={msg.id}
                        onClick={() => handleSelectMessage(msg)}
                        className={`cursor-pointer p-2 hover:bg-gray-100 ${!msg.is_read ? 'font-bold' : ''
                          }`}
                      >
                        {msg.sender_name}: {msg.subject}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Conversation Thread */}
              <div className="col-span-2 bg-white shadow p-4 rounded">
                <h2 className="text-lg font-semibold mb-2">💬 Conversation</h2>
                {selectedMessage ? (
                  <div>
                    <p><strong>De:</strong> {selectedMessage.sender_name}</p>
                    <p><strong>Sujet:</strong> {selectedMessage.subject}</p>
                    <div className="mt-3">{selectedMessage.body}</div>
                    <button
                      onClick={() =>
                        router.post(`/dashboard/inbox/delete/${selectedMessage.id}`)
                      }
                      className="mt-4 bg-red-500 text-white px-4 py-1 rounded"
                    >
                      Supprimer
                    </button>
                  </div>
                ) : (
                  <p>Sélectionnez un message pour voir la conversation</p>
                )}
              </div>
            </div>

            {/* New Message Form */}
            <div className="mt-10 bg-white shadow p-4 rounded">
              <h2 className="text-lg font-semibold mb-2">✉️ Envoyer un message</h2>
              <form onSubmit={handleSendMessage} className="space-y-3">
                <input
                  type="text"
                  placeholder="Destinataire"
                  className="w-full border p-2 rounded"
                  value={newMessage.recipient}
                  onChange={(e) =>
                    setNewMessage({ ...newMessage, recipient: e.target.value })
                  }
                  required
                />
                <input
                  type="text"
                  placeholder="Sujet"
                  className="w-full border p-2 rounded"
                  value={newMessage.subject}
                  onChange={(e) =>
                    setNewMessage({ ...newMessage, subject: e.target.value })
                  }
                  required
                />
                <textarea
                  placeholder="Message"
                  className="w-full border p-2 rounded"
                  rows="4"
                  value={newMessage.body}
                  onChange={(e) =>
                    setNewMessage({ ...newMessage, body: e.target.value })
                  }
                  required
                ></textarea>
                <button
                  type="submit"
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-500"
                >
                  Envoyer
                </button>
              </form>
            </div>
          </div>
        </main>
      </div>
    </UserLayout>
  );
}
