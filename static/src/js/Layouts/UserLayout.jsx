// resources/js/Layouts/UserLayout.jsx
import React, { useEffect, useState } from 'react'
import { router, usePage, Link } from '@inertiajs/react'
import { getCookie } from '../lib/utils'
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
            { label: 'Maya', href: '/maya', icon: Bot },

            { label: 'Boîte de réception', href: '/users/support/', icon: Mail },
            { label: 'Avis et commentaires', href: '/users/comments', icon: MessageCircle },

        ],
    },
]

export default function UserLayout({ children, user }) {
  const { url } = usePage()
  const [isOpen, setIsOpen] = useState(false)
  const [supportUnread, setSupportUnread] = useState(0)

  useEffect(() => {
    let mounted = true
    async function fetchCount() {
      try {
        const res = await fetch('/api/support/unread-count/', {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        })
        if (!res.ok) return
        const data = await res.json()
        if (mounted) setSupportUnread(Number(data.unread_count || 0))
      } catch {}
    }
    fetchCount()
    const iv = setInterval(fetchCount, 30000)
    return () => { mounted = false; clearInterval(iv) }
  }, [])

  const handleSupportClick = async (e) => {
    e.preventDefault()
    try {
      await fetch('/api/support/mark-read/', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCookie('csrftoken') },
        body: JSON.stringify({}),
      })
      setSupportUnread(0)
    } catch {}
    router.visit('/users/support/')
    setIsOpen(false)
  }

  const NavLink = ({ href, icon: Icon, label, badgeCount = 0 }) => {
    const normalize = (u) => (u ? u.replace(/\/+$/, '') : '')
    const isActive = normalize(url).startsWith(normalize(href))
    const base = 'flex items-center justify-between gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors'
    const cls = isActive ? 'bg-emerald-600/10 text-emerald-700' : 'text-gray-700 hover:bg-emerald-50'

    if (href === '/users/support/') {
      return (
        <button onClick={handleSupportClick} className={`${base} ${cls} w-full text-left`}>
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

    return (
      <Link href={href} onClick={() => setIsOpen(false)} className={`${base} ${cls}`}>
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
    <div className="flex h-screen bg-gradient-to-br from-emerald-50 via-white to-orange-50">
      {/* Sidebar */}
      <div className={`fixed md:static z-40 top-0 left-0 h-full w-72 bg-white/80 backdrop-blur-md border-r border-gray-100 transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="flex items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2">
            <img src="/static/images/Fichier 11-8.png" alt="Logo" className="h-8 w-8" />
            <span className="sr-only">Accueil</span>
          </Link>
          <button onClick={() => setIsOpen(false)} className="md:hidden"><X className="w-6 h-6 text-gray-600" /></button>
        </div>

        <nav className="px-4 py-4 space-y-6 overflow-y-auto h-[calc(100%-140px)]">
          {NAV_SECTIONS.map(section => (
            <div key={section.title}>
              <p className="uppercase text-xs tracking-wide text-gray-400 px-2 mb-2">{section.title}</p>
              <div className="space-y-1">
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
            </div>
          ))}
        </nav>

        {user && (
          <div className="absolute bottom-0 w-full px-4 py-4 border-t border-gray-100 bg-white/80 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <img src={user.avatar || `https://i.pravatar.cc/40?u=${user.username}`} alt={user.username} className="w-10 h-10 rounded-full border" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate text-gray-800">{user.username}</p>
                <p className="text-xs text-gray-500 truncate">{user.role || 'Membre'}</p>
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </div>
            <button onClick={() => router.post('/logout')} className="w-full mt-3 flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-orange-500 text-white py-2 px-3 rounded-md text-sm hover:opacity-95">
              <LogOut className="w-4 h-4" /> Se déconnecter
            </button>
          </div>
        )}
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col w-full">
        <div className="md:hidden flex items-center justify-between bg-white/90 backdrop-blur-md px-4 py-3 border-b border-gray-100">
          <button onClick={() => setIsOpen(true)}><Menu className="w-6 h-6 text-gray-600" /></button>
          <div className="flex items-center gap-4">
            <Bell className="w-5 h-5 text-gray-600" />
            <button onClick={() => router.post('/logout')} className="flex items-center gap-2 text-sm bg-gradient-to-r from-emerald-500 to-orange-500 text-white px-3 py-1.5 rounded">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>

        <main className="p-6 overflow-y-auto flex-1">{children}</main>
      </div>
    </div>
  )
}

