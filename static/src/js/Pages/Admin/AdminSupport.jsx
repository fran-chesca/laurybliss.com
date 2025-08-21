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
            <div className="min-h-screen p-6 bg-gray-50">
                <div className="max-w-7xl mx-auto grid grid-cols-4 gap-6">
                    {/* Left: Conversations List */}
                    <div className="col-span-1 bg-white rounded-2xl shadow-lg p-4 border border-gray-100">
                        <h3 className="text-lg font-bold mb-4 text-gray-800">Conversations</h3>
                        <div className="space-y-3 max-h-[70vh] overflow-y-auto custom-scrollbar">
                            {conversations.map(conv => (
                                <button
                                    key={conv.id}
                                    onClick={() => setSelectedId(conv.id)}
                                    className={`w-full text-left p-4 rounded-xl transition-all duration-200 flex justify-between items-start ${
                                        conv.id === selectedId
                                            ? 'bg-orange-50 border border-orange-300'
                                            : 'hover:bg-gray-100'
                                    }`}
                                >
                                    <div>
                                        <div className="font-semibold text-gray-800">{conv.subject}</div>
                                        <div className="text-xs text-gray-500 mt-1">
                                            {conv.user.username} •{' '}
                                            {conv.messages.length
                                                ? new Date(conv.messages[conv.messages.length - 1].created_at).toLocaleString()
                                                : ''}
                                        </div>
                                    </div>
                                    <div
                                        className={`text-xs font-medium ${
                                            conv.status === 'open' ? 'text-green-500' : 'text-gray-400'
                                        }`}
                                    >
                                        {conv.status}
                                    </div>
                                </button>
                            ))}
                            {conversations.length === 0 && (
                                <div className="text-sm text-gray-500 text-center py-4">No conversations yet.</div>
                            )}
                        </div>
                    </div>

                    {/* Right: Conversation Messages + Reply */}
                    <div className="col-span-3 bg-white rounded-2xl shadow-lg flex flex-col border border-gray-100">
                        {/* Header */}
                        <div className="p-6 border-b bg-gray-50 rounded-t-2xl">
                            <h2 className="text-2xl font-semibold text-gray-800">
                                {selectedConv ? selectedConv.subject : 'Select a conversation'}
                            </h2>
                            {selectedConv && (
                                <div className="text-sm text-gray-500 mt-1">
                                    From: <span className="font-medium">{selectedConv.user.username}</span> •{' '}
                                    {selectedConv.user.email}
                                </div>
                            )}
                        </div>

                        {/* Messages Area */}
                        <div
                            className="flex-1 p-6 overflow-y-auto space-y-4 bg-gray-50"
                            ref={scrollRef}
                        >
                            {!selectedConv && (
                                <div className="text-sm text-gray-500 text-center py-6">
                                    Choose a conversation from the left to view messages.
                                </div>
                            )}

                            {selectedConv &&
                                selectedConv.messages.map(msg => (
                                    <div
                                        key={msg.id}
                                        className={`max-w-xl p-4 rounded-xl shadow-sm ${
                                            msg.sender_role === 'admin'
                                                ? 'bg-orange-50 self-end ml-auto'
                                                : 'bg-white border border-gray-100'
                                        }`}
                                    >
                                        <div className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed">
                                            {msg.body}
                                        </div>
                                        <div className="text-xs text-gray-400 mt-2">
                                            {msg.sender_role === 'admin' ? 'Admin' : msg.sender_username || 'User'} •{' '}
                                            {new Date(msg.created_at).toLocaleString()}
                                        </div>
                                    </div>
                                ))}
                        </div>

                        {/* Reply Box */}
                        {selectedConv && (
                            <div className="p-4 border-t bg-gray-50 rounded-b-2xl">
                                <form onSubmit={handleReply} className="flex gap-3">
                                    <input
                                        type="text"
                                        placeholder="Write a reply..."
                                        className="flex-1 border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-orange-400 focus:outline-none"
                                        value={data.message}
                                        onChange={e => setData('message', e.target.value)}
                                    />
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="bg-orange-500 hover:bg-orange-400 text-white px-5 py-2 rounded-xl font-medium shadow-md transition-all"
                                    >
                                        Reply
                                    </button>
                                </form>
                                {errors.message && (
                                    <div className="text-red-500 text-sm mt-2">{errors.message}</div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Flash Messages */}
                <div className="fixed top-6 right-6 space-y-2 z-50">
                    {flash?.success && (
                        <div className="bg-green-100 text-green-800 p-3 rounded-lg shadow-md">{flash.success}</div>
                    )}
                    {flash?.error && (
                        <div className="bg-red-100 text-red-800 p-3 rounded-lg shadow-md">{flash.error}</div>
                    )}
                </div>
            </div>
        </AdminLayout>
    )
}
