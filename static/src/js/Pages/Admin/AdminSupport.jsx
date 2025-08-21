// resources/js/Pages/Admin/Support.jsx
import React, { useState, useEffect, useRef } from 'react'
import { Head, usePage, useForm } from '@inertiajs/react'
import AdminLayout from '../../Layouts/AdminLayout.jsx' // update path if different

export default function AdminSupport() {
    const { conversations = [], flash } = usePage().props

    // selected conversation id
    const [selectedId, setSelectedId] = useState(conversations.length ? conversations[0].id : null)
    useEffect(() => {
        if (conversations.length && !selectedId) setSelectedId(conversations[0].id)
    }, [conversations])

    // Reply form per conversation
    const { data, setData, post, processing, errors, reset } = useForm({
        message: '',
    })

    const scrollRef = useRef(null)
    useEffect(() => {
        // auto-scroll to bottom when conversations change
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [conversations, selectedId])

    const selectedConv = conversations.find(c => c.id === selectedId) || null

    const handleReply = (e) => {
        e.preventDefault()
        if (!selectedId) return
        post(`/admin/support/reply/${selectedId}/`, {
            preserveState: true,
            data: { message: data.message },
            onSuccess: () => reset('message'),
        })
    }

    return (
        <AdminLayout>
            <Head title="Support - Admin" />
            <div className="min-h-screen p-6 bg-gray-100">
                <div className="max-w-7xl mx-auto grid grid-cols-4 gap-6">
                    {/* Left: conversations list */}
                    <div className="col-span-1 bg-white rounded shadow p-4">
                        <h3 className="text-lg font-semibold mb-3">Conversations</h3>
                        <div className="space-y-2 max-h-[70vh] overflow-y-auto">
                            {conversations.map(conv => (
                                <button
                                    key={conv.id}
                                    onClick={() => setSelectedId(conv.id)}
                                    className={`w-full text-left p-3 rounded flex justify-between items-start ${conv.id === selectedId ? 'bg-green-50 border border-green-200' : 'hover:bg-gray-50'}`}
                                >
                                    <div>
                                        <div className="font-medium">{conv.subject}</div>
                                        <div className="text-xs text-gray-500">{conv.user.username} • {conv.messages.length ? new Date(conv.messages[conv.messages.length -1].created_at).toLocaleString() : ''}</div>
                                    </div>
                                    <div className="text-xs text-gray-400">{conv.status}</div>
                                </button>
                            ))}
                            {conversations.length === 0 && <div className="text-sm text-gray-500">No conversations yet.</div>}
                        </div>
                    </div>

                    {/* Right: conversation messages + reply */}
                    <div className="col-span-3 bg-white rounded shadow flex flex-col">
                        <div className="p-4 border-b">
                            <h2 className="text-xl font-semibold">{selectedConv ? selectedConv.subject : 'Select a conversation'}</h2>
                            {selectedConv && <div className="text-sm text-gray-500">From: {selectedConv.user.username} • {selectedConv.user.email}</div>}
                        </div>

                        <div className="flex-1 p-4 overflow-y-auto space-y-4" ref={scrollRef}>
                            {!selectedConv && <div className="text-sm text-gray-500">Choose a conversation from the left to view messages.</div>}

                            {selectedConv && selectedConv.messages.map(msg => (
                                <div key={msg.id} className={`max-w-3/4 p-3 rounded ${msg.sender_role === 'admin' ? 'bg-green-50 self-end ml-auto' : 'bg-gray-50 self-start'}`}>
                                    <div className="whitespace-pre-wrap text-sm text-gray-700">{msg.body}</div>
                                    <div className="text-xs text-gray-400 mt-1">{msg.sender_role === 'admin' ? 'Admin' : msg.sender_username || 'User'} • {new Date(msg.created_at).toLocaleString()}</div>
                                </div>
                            ))}
                        </div>

                        {selectedConv && (
                            <div className="p-4 border-t">
                                <form onSubmit={handleReply} className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="Write a reply..."
                                        className="flex-1 border p-2 rounded"
                                        value={data.message}
                                        onChange={e => setData('message', e.target.value)}
                                    />
                                    <button type="submit" disabled={processing} className="bg-blue-600 text-white px-4 py-2 rounded">Reply</button>
                                </form>
                                {errors.message && <div className="text-red-500 text-sm mt-2">{errors.message}</div>}
                            </div>
                        )}
                    </div>
                </div>

                {/* Flashes */}
                <div className="fixed top-6 right-6">
                    {flash?.success && <div className="bg-green-100 text-green-800 p-2 rounded mb-2">{flash.success}</div>}
                    {flash?.error && <div className="bg-red-100 text-red-800 p-2 rounded mb-2">{flash.error}</div>}
                </div>
            </div>
        </AdminLayout>
    )
}
