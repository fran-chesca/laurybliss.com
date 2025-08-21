// resources/js/Layouts/UserLayout.jsx
import React, { useEffect, useState } from 'react'
import { router, usePage, Link } from '@inertiajs/react'
import { getCookie } from '../lib/utils' // adjust path
import {
    Users,
    NotepadText,
    Heart,
    Mail,
    Bot,
    MessageCircle,
    Menu,
    X,
    ChevronDown,
    Bell,
    LogOut,
} from 'lucide-react'

const NAV_SECTIONS = [
    {
        title: 'Overview',
        links: [

            { label: 'Profile', href: '/users/profile', icon: Users },
            { label: 'Mes commandes', href: '/users/orders', icon: NotepadText },
            { label: 'Liste de souhaits', href: '/users/wishlist', icon: Heart },
            // link below goes to the shared /support/ route
            { label: 'Boîte de réception', href: '/users/support/', icon: Mail },
            { label: 'Assistant IA', href: '/users/assistant', icon: Bot },
            { label: 'Avis et commentaires', href: '/users/comments', icon: MessageCircle },

        ],
    },
]

export default function UserLayout({ children, user }) {
    const { url } = usePage()
    const [isOpen, setIsOpen] = useState(false)
    const [supportUnread, setSupportUnread] = useState(0)

    useEffect(() => {
        let mounted = true;

        async function fetchCount() {
            try {
                const res = await fetch('/api/support/unread-count/', {
                    method: 'GET',
                    credentials: 'include', // session cookie must be sent
                    headers: {
                        'Accept': 'application/json',
                    },
                });

                console.log('[unread-count] HTTP', res.status, res.statusText);

                if (!res.ok) {
                    // log body for debugging
                    const text = await res.text();
                    console.warn('[unread-count] response text:', text);
                    return;
                }

                const data = await res.json();
                console.log('[unread-count] json:', data);

                if (mounted) setSupportUnread(Number(data.unread_count || 0));
            } catch (err) {
                console.error('[unread-count] fetch error:', err);
            }
        }

        fetchCount();
        const iv = setInterval(fetchCount, 30000);
        return () => { mounted = false; clearInterval(iv); };
    }, []);
    // Called when user clicks Support nav link; mark all admin->user unread as read then navigate
    const handleSupportClick = async (e) => {
        e.preventDefault()
        try {
            // ensure CSRF header
            await fetch('/api/support/mark-read/', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCookie('csrftoken'),
                },
                body: JSON.stringify({}), // no conversation_id -> mark all admin->user unread for this user
            })
            // update local badge immediately
            setSupportUnread(0)
        } catch (err) {
            console.error('Failed to mark read', err)
        }
        // navigate via Inertia (preserves SPA)
        router.visit('/users/support/')
        setIsOpen(false)
    }

    const NavLink = ({ href, icon: Icon, label, badgeCount = 0 }) => {
        const normalize = (u) => (u ? u.replace(/\/+$/, '') : '')
        const isActive = normalize(url).startsWith(normalize(href))
        // For the support link we want to call handleSupportClick rather than simple navigation
        if (href === '/users/support/') {
            return (
                <button
                    onClick={handleSupportClick}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${isActive ? 'bg-green-600 text-black' : 'text-black hover:bg-green-600'}`}
                >
                    <div className="flex items-center gap-3">
                        <Icon className="w-5 h-5" />
                        <span>{label}</span>
                    </div>

                    {badgeCount > 0 && (
                        <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold rounded-full bg-red-600 text-white">
              {badgeCount}
            </span>
                    )}
                </button>
            )
        }

        // Normal nav link
        return (
            <Link
                href={href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center justify-between gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    isActive ? 'bg-green-600 text-black' : 'text-black hover:bg-green-600'
                }`}
            >
                <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5" />
                    <span>{label}</span>
                </div>

                {badgeCount > 0 && (
                    <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold rounded-full bg-red-600 text-white">
            {badgeCount}
          </span>
                )}
            </Link>
        )
    }

    return (
        <div className="flex h-screen bg-[#f5f6fa]">
            <div className={`fixed md:static z-40 top-0 left-0 h-full w-64 bg-gray-200 text-black transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
                <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
                    <h2 className="text-2xl text-yellow-600 font-bold">Mon Compte</h2>
                    <button onClick={() => setIsOpen(false)} className="md:hidden"><X className="w-6 h-6" /></button>
                </div>

                <nav className="px-4 py-6 space-y-6 overflow-y-auto h-[calc(100%-180px)]">
                    {NAV_SECTIONS.map(section => (
                        <div key={section.title}>
                            <p className="uppercase text-xs text-black mb-2">{section.title}</p>
                            <div className="space-y-2">
                                {section.links.map(link => (
                                    <NavLink
                                        key={link.href}
                                        href={link.href}
                                        icon={link.icon}
                                        label={link.label}
                                        badgeCount={link.href === '/users/support/' ? supportUnread : 0}
                                    />
                                ))}
                            </div>
                            <div className='mt-4 text-center text-[#2f365f] text-lg font-bold'>
                                <Link href="/" className='hover:underline text-[#2f365f]'>Back to Home</Link>
                            </div>
                        </div>
                    ))}
                </nav>

                {user && (
                    <div className="absolute bottom-0 w-full px-4 py-4 border-t border-white/10 bg-[#2f365f]">
                        <div className="flex items-center gap-3">
                            <img src={user.avatar || `https://i.pravatar.cc/40?u=${user.username}`} alt={user.username} className="w-10 h-10 rounded-full border-2 border-white" />
                            <div className="flex-1">
                                <p className="text-sm font-semibold">{user.username}</p>
                                <p className="text-xs text-gray-300">{user.role}</p>
                            </div>
                            <ChevronDown className="w-4 h-4 text-white" />
                        </div>
                        <button onClick={() => router.post('/logout')} className="w-full mt-3 flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white py-2 px-3 rounded text-sm">
                            <LogOut className="w-4 h-4" /> Logout
                        </button>
                    </div>
                )}
            </div>

            <div className="flex-1 flex flex-col w-full">
                <div className="md:hidden flex items-center justify-between bg-white px-4 py-3 shadow">
                    <button onClick={() => setIsOpen(true)}><Menu className="w-6 h-6 text-gray-600" /></button>
                    <div className="flex items-center gap-4">
                        <Bell className="w-5 h-5 text-gray-600" />
                        <button onClick={() => router.post('/logout')} className="flex items-center gap-2 text-sm bg-orange-500 text-white px-3 py-1.5 rounded">
                            <LogOut className="w-4 h-4" /> Logout
                        </button>
                    </div>
                </div>

                <main className="p-6 overflow-y-auto flex-1">{children}</main>
            </div>
        </div>
    )
}
