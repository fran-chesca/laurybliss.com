// resources/js/Pages/Dashboard/Support.jsx
import React, { useState, useEffect } from 'react'
import { Head, usePage, useForm } from '@inertiajs/react'
import UserLayout from '../../Layouts/UserLayout.jsx'

export default function Support() {
    const { support = {}, conversations = [], flash } = usePage().props

    // selected conversation id (default to first if any)
    const [selectedId, setSelectedId] = useState(conversations.length ? conversations[0].id : null)

    // form for creating new conversation
    const { data: newData, setData: setNewData, post: postNew, processing: processingNew, errors: errorsNew } = useForm({
        subject: '',
        message: '',
    })

    // form for replying to conversation
    const { data: replyData, setData: setReplyData, post: postReply, processing: processingReply, errors: errorsReply } = useForm({
        conversation_id: selectedId,
        message: '',
    })

    useEffect(() => {
        // update reply conversation_id when selection changes
        setReplyData('conversation_id', selectedId)
    }, [selectedId])

    // helpers to post
    const createConversation = (e) => {
        e.preventDefault()
        postNew('/users/support/', {
            preserveState: true,
            data: newData,
            onSuccess: () => {
                setNewData({ subject: '', message: '' })
            },
        })
    }

    const replyConversation = (e) => {
        e.preventDefault()
        postReply('/users/support/', {
            preserveState: true,
            data: replyData,
            onSuccess: () => {
                setReplyData('message', '')
            },
        })
    }

    // find selected conversation object
    const selectedConv = conversations.find(c => c.id === selectedId) || null

    return (
        <UserLayout>
            <Head title="Support" />

            <div className="flex min-h-screen bg-gray-50 pt-8">
                <div className="max-w-6xl mx-auto w-full grid grid-cols-4 gap-6 px-4">
                    {/* Left column: Conversations & New Conversation Form */}
                    <div className="col-span-1 bg-white rounded-2xl shadow-lg p-5 border border-gray-100">
                        <h3 className="text-lg font-bold mb-4 text-gray-800">Conversations</h3>

                        {/* Conversation list */}
                        <div className="space-y-3 max-h-[60vh] overflow-y-auto custom-scrollbar">
                            {conversations.length === 0 && (
                                <p className="text-sm text-gray-500 text-center py-4">
                                    You have no conversations yet.
                                </p>
                            )}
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
                                            {conv.messages.length
                                                ? conv.messages[conv.messages.length - 1].created_at.split('T')[0]
                                                : ''}
                                        </div>
                                    </div>
                                    <div className="text-xs text-gray-400">{conv.status}</div>
                                </button>
                            ))}
                        </div>

                        {/* New Conversation Form */}
                        <div className="mt-6 pt-4 border-t border-gray-200">
                            <h4 className="font-semibold mb-3 text-gray-700">Start a New Conversation</h4>
                            <form onSubmit={createConversation} className="space-y-3">
                                <input
                                    type="text"
                                    placeholder="Subject"
                                    className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-orange-400 focus:outline-none"
                                    value={newData.subject}
                                    onChange={e => setNewData('subject', e.target.value)}
                                />
                                {errorsNew.subject && (
                                    <p className="text-red-500 text-sm">{errorsNew.subject}</p>
                                )}
                                <textarea
                                    placeholder="Message"
                                    className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-orange-400 focus:outline-none"
                                    rows="4"
                                    value={newData.message}
                                    onChange={e => setNewData('message', e.target.value)}
                                />
                                {errorsNew.message && (
                                    <p className="text-red-500 text-sm">{errorsNew.message}</p>
                                )}
                                <button
                                    type="submit"
                                    disabled={processingNew}
                                    className="w-full bg-orange-500 hover:bg-orange-400 text-white font-medium px-4 py-2 rounded-xl shadow-md transition-all"
                                >
                                    Send
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Right column: Messages */}
                    <div className="col-span-3 bg-white rounded-2xl shadow-lg p-6 flex flex-col border border-gray-100">
                        {/* Header */}
                        <div className="mb-4 pb-4 border-b border-gray-200">
                            <h2 className="text-2xl font-semibold text-gray-800">
                                {selectedConv ? selectedConv.subject : 'Select a conversation'}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                {selectedConv ? `Status: ${selectedConv.status}` : ''}
                            </p>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto space-y-4 pb-6 bg-gray-50 rounded-xl p-4">
                            {!selectedConv && (
                                <p className="text-sm text-gray-500 text-center py-6">
                                    Choose a conversation to view messages.
                                </p>
                            )}

                            {selectedConv && selectedConv.messages.length === 0 && (
                                <p className="text-sm text-gray-500 text-center py-6">
                                    No messages yet.
                                </p>
                            )}

                            {selectedConv &&
                                selectedConv.messages.map(msg => (
                                    <div
                                        key={msg.id}
                                        className={`max-w-xl p-4 rounded-xl shadow-sm ${
                                            msg.sender_role === 'user'
                                                ? 'bg-white border border-gray-100 self-start'
                                                : 'bg-orange-50 self-end ml-auto'
                                        }`}
                                    >
                                        <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                                            {msg.body}
                                        </div>
                                        <div className="text-xs text-gray-400 mt-2">
                                            {msg.sender_role === 'user'
                                                ? msg.sender_username || 'You'
                                                : 'Admin'}{' '}
                                            • {msg.created_at.split('T')[0]}{' '}
                                            {msg.created_at.split('T')[1].split('.')[0]}
                                        </div>
                                    </div>
                                ))}
                        </div>

                        {/* Reply form */}
                        {selectedConv && (
                            <div className="mt-4 pt-4 border-t border-gray-200">
                                <form onSubmit={replyConversation} className="flex gap-3">
                                    <input type="hidden" name="conversation_id" value={selectedId} />
                                    <input
                                        placeholder="Write a reply..."
                                        className="flex-1 border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-orange-400 focus:outline-none"
                                        value={replyData.message}
                                        onChange={e => setReplyData('message', e.target.value)}
                                    />
                                    <button
                                        type="submit"
                                        disabled={processingReply}
                                        className="bg-orange-500 hover:bg-orange-400 text-white px-6 py-2 rounded-xl font-medium shadow-md transition-all"
                                    >
                                        Reply
                                    </button>
                                </form>
                            </div>
                        )}
                    </div>
                </div>

                {/* Inline Flash Messages */}
                <div className="fixed top-6 right-6 space-y-2 z-50">
                    {flash?.success && (
                        <div className="bg-green-100 text-green-800 p-3 rounded-lg shadow-md">
                            {flash.success}
                        </div>
                    )}
                    {flash?.error && (
                        <div className="bg-red-100 text-red-800 p-3 rounded-lg shadow-md">
                            {flash.error}
                        </div>
                    )}
                </div>
            </div>
        </UserLayout>
    )
}
