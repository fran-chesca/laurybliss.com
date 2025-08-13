import React, { useState, useEffect } from 'react';
import { Head, usePage, Link, router } from '@inertiajs/react';


export default function Inbox({ messages = [], notifications = [], currentUser }) {
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [newMessage, setNewMessage] = useState({ recipient: '', subject: '', body: '' });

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
  const { auth } = usePage().props;
  const user = auth?.user || {};
  const [activeTab, setActiveTab] = useState('Profile');

  return (
      <div className="flex min-h-screen bg-gray-100">
        {/* Sidebar */}
        <aside className="w-64 bg-white shadow-md p-4">
          <h2 className="text-xl font-semibold mb-6">Mon Compte</h2>
          <nav className="space-y-2">
            <Link href="/dashboard/profile" className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
              <i className="fas fa-user mr-2"></i>
              Informations du profil
            </Link>
            <Link href="/dashboard/orders" className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
              <i className="fas fa-box mr-2"></i>
              Ma commande
            </Link>
            <Link
                href="/dashboard/wishlist"
                className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded"
            >
              <i className="fas fa-heart mr-2" />
              Liste de souhaits
            </Link>
            <Link href="/dashboard/wallet" className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
              <i className="fas fa-wallet mr-2"></i>
              Mon portefeuille
            </Link>
            <Link href="/dashboard/inbox" className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
              <i className="fas fa-envelope mr-2"></i>
              Boîte de réception
            </Link>
            <Link href="/dashboard/support" className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
              <i className="fas fa-headset mr-2"></i>
              Support Client
            </Link>
            <Link href="/dashboard/assistant" className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
              <i className="fas fa-robot mr-2"></i>
              Assistant IA
            </Link>
            <Link href="/dashboard/comments" className="block w-full text-left px-3 py-2 hover:bg-gray-200 rounded">
              <i className="fas fa-comments mr-2"></i>
              Avis et commentaires
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <Head title="Boîte de réception" />
          <div className="p-4 mt-20">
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
                              className={`cursor-pointer p-2 hover:bg-gray-100 ${
                                  !msg.is_read ? 'font-bold' : ''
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
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                  Envoyer
                </button>
              </form>
            </div>
          </div>
        </main>
      </div>
  );
}

