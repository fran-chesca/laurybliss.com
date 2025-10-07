import React, { useState, useEffect, useRef } from 'react';
import { Head } from '@inertiajs/react';
import UserLayout from '../Layouts/UserLayout.jsx';

const FAST_API_URL = 'https://72b8a832ba7a.ngrok-free.app/api/v1/chat';

export default function Maya() {
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [threadId, setThreadId] = useState(() => {
        return localStorage.getItem('maya_thread_id') || Math.random().toString(36).substring(2, 10);
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const messagesEndRef = useRef(null);

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    // Load chat from localStorage on thread change
    useEffect(() => {
        const saved = localStorage.getItem(`maya_chat_${threadId}`);
        if (saved) {
            try {
                setMessages(JSON.parse(saved));
            } catch (e) {
                setMessages([]);
            }
        } else {
            setMessages([]);
        }
    }, [threadId]);

    // Save to localStorage whenever messages change
    useEffect(() => {
        localStorage.setItem(`maya_chat_${threadId}`, JSON.stringify(messages));
        localStorage.setItem('maya_thread_id', threadId);
    }, [messages, threadId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!inputMessage.trim() || loading) return;

        const userMsg = inputMessage.trim();
        setInputMessage('');
        setError('');

        // Add user message
        const newUserMsg = { role: 'user', content: userMsg };
        setMessages((prev) => [...prev, newUserMsg]);

        try {
            setLoading(true);

            // ⚠️ ngrok requires this header to skip warning page
            const response = await fetch(FAST_API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: userMsg,
                    thread_id: threadId,
                }),
            });

            if (!response.ok) {
                throw new Error(`AI service returned ${response.status}`);
            }

            const data = await response.json();

            // Update thread_id if changed (unlikely, but safe)
            if (data.thread_id && data.thread_id !== threadId) {
                setThreadId(data.thread_id);
            }

            // Add AI response
            setMessages((prev) => [...prev, { role: 'assistant', content: data.response }]);
        } catch (err) {
            setError('Failed to reach Maya. Please check your connection.');
            console.error('FastAPI Error:', err);
            // Optionally add error as assistant message
            setMessages((prev) => [
                ...prev,
                { role: 'assistant', content: 'Sorry, I’m having trouble connecting. Try again in a moment! 💬' },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const startNewChat = () => {
        const newId = Math.random().toString(36).substring(2, 10);
        setThreadId(newId);
        setMessages([]);
        setError('');
    };

    return (
        <UserLayout>
            <Head title="Assistant AI — Maya" />

            <div className="flex flex-col min-h-screen bg-gray-100">
                <main className="flex-1 flex flex-col">
                    <div className="max-w-4xl w-full mx-auto px-4 py-5 flex-1 flex flex-col">
                        {/* Header */}
                        <div className="flex justify-between items-center mb-4">
                            <h1 className="text-2xl font-bold text-gray-800">Assistant AI — Maya</h1>
                            <button
                                onClick={startNewChat}
                                className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 transition"
                            >
                                New Chat
                            </button>
                        </div>

                        {/* Chat Box */}
                        <div className="bg-white rounded-xl shadow flex-1 overflow-hidden flex flex-col border">
                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                {messages.length === 0 && !loading ? (
                                    <div className="h-full flex items-center justify-center text-gray-500 italic text-center px-4">
                                        💬 Ask Maya about beauty, skincare, or Laury Bliss products!
                                    </div>
                                ) : (
                                    <>
                                        {messages.map((msg, i) => (
                                            <div
                                                key={i}
                                                className={`max-w-[85%] p-3.5 rounded-2xl ${
                                                    msg.role === 'user'
                                                        ? 'bg-blue-500 text-white ml-auto'
                                                        : 'bg-gray-100 text-gray-800 mr-auto'
                                                }`}
                                            >
                                                {msg.content}
                                            </div>
                                        ))}
                                        {loading && (
                                            <div className="bg-gray-100 p-3.5 rounded-2xl max-w-md text-gray-600">
                                                Maya is thinking...
                                            </div>
                                        )}
                                        <div ref={messagesEndRef} />
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="mt-3 bg-red-100 text-red-700 p-2.5 rounded-lg text-sm">
                                {error}
                            </div>
                        )}

                        {/* Input */}
                        <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
                            <input
                                type="text"
                                value={inputMessage}
                                onChange={(e) => setInputMessage(e.target.value)}
                                placeholder="Type your message to Maya..."
                                className="flex-1 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                disabled={loading}
                            />
                            <button
                                type="submit"
                                disabled={!inputMessage.trim() || loading}
                                className="bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700 disabled:opacity-60 font-medium"
                            >
                                Send
                            </button>
                        </form>
                    </div>
                </main>
            </div>
        </UserLayout>
    );
}