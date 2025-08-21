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

            <div className="flex min-h-screen bg-gray-100 pt-6">
                <div className="max-w-6xl mx-auto w-full grid grid-cols-4 gap-6 px-4">
                    {/* Left column: conversations & create button */}
                    <div className="col-span-1 bg-white rounded p-4 shadow">
                        <h3 className="text-lg font-semibold mb-3">Conversations</h3>

                        <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                            {conversations.length === 0 && <p className="text-sm text-gray-500">You have no conversations yet.</p>}
                            {conversations.map(conv => (
                                <button
                                    key={conv.id}
                                    onClick={() => setSelectedId(conv.id)}
                                    className={`w-full text-left p-3 rounded ${conv.id === selectedId ? 'bg-green-50 border border-green-200' : 'hover:bg-gray-50'}`}
                                >
                                    <div className="flex justify-between">
                                        <div>
                                            <div className="font-medium">{conv.subject}</div>
                                            <div className="text-xs text-gray-500">{conv.messages.length ? conv.messages[conv.messages.length - 1].created_at.split('T')[0] : ''}</div>
                                        </div>
                                        <div className="text-xs text-gray-400">{conv.status}</div>
                                    </div>
                                </button>
                            ))}
                        </div>

                        {/* New conversation form */}
                        <div className="mt-6">
                            <h4 className="font-semibold mb-2">New message</h4>
                            <form onSubmit={createConversation} className="space-y-2">
                                <input type="text" placeholder="Subject" className="w-full border p-2 rounded" value={newData.subject} onChange={e => setNewData('subject', e.target.value)} />
                                {errorsNew.subject && <p className="text-red-500 text-sm">{errorsNew.subject}</p>}
                                <textarea placeholder="Message" className="w-full border p-2 rounded" value={newData.message} onChange={e => setNewData('message', e.target.value)} />
                                {errorsNew.message && <p className="text-red-500 text-sm">{errorsNew.message}</p>}
                                <button type="submit" disabled={processingNew} className="mt-2 w-full bg-blue-600 text-white px-3 py-2 rounded">Send</button>
                            </form>
                        </div>
                    </div>

                    {/* Right column: messages */}
                    <div className="col-span-3 bg-white rounded p-4 shadow flex flex-col">
                        <div className="mb-4">
                            <h2 className="text-xl font-semibold">{selectedConv ? selectedConv.subject : 'Select a conversation'}</h2>
                            <p className="text-sm text-gray-500">{selectedConv ? `Status: ${selectedConv.status}` : ''}</p>
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-4 pb-4">
                            {!selectedConv && <p className="text-sm text-gray-500">Choose a conversation to view messages.</p>}

                            {selectedConv && selectedConv.messages.length === 0 && <p className="text-sm text-gray-500">No messages yet.</p>}

                            {selectedConv && selectedConv.messages.map(msg => (
                                <div key={msg.id} className={`p-3 rounded ${msg.sender_role === 'user' ? 'bg-gray-50 self-start' : 'bg-green-50 self-end'}`}>
                                    <div className="text-sm text-gray-700 whitespace-pre-wrap">{msg.body}</div>
                                    <div className="text-xs text-gray-400 mt-1">{msg.sender_role === 'user' ? (msg.sender_username || 'You') : 'Admin'} • {msg.created_at.split('T')[0] } {msg.created_at.split('T')[1].split('.')[0]}</div>
                                </div>
                            ))}
                        </div>

                        {/* Reply form */}
                        {selectedConv && (
                            <div className="mt-4 border-t pt-4">
                                <form onSubmit={replyConversation} className="flex gap-2">
                                    <input type="hidden" name="conversation_id" value={selectedId} />
                                    <input placeholder="Write a reply..." className="flex-1 border p-2 rounded" value={replyData.message} onChange={e => setReplyData('message', e.target.value)} />
                                    <button type="submit" disabled={processingReply} className="bg-blue-600 text-white px-4 py-2 rounded">Reply</button>
                                </form>
                            </div>
                        )}
                    </div>
                </div>

                {/* Inline flash */}
                <div className="fixed top-6 right-6">
                    {flash?.success && <div className="bg-green-100 text-green-800 p-2 rounded mb-2">{flash.success}</div>}
                    {flash?.error && <div className="bg-red-100 text-red-800 p-2 rounded mb-2">{flash.error}</div>}
                </div>
            </div>
        </UserLayout>
    )
}
