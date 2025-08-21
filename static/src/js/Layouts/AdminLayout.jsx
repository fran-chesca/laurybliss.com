import React, { useState } from 'react'
import { router, usePage,Link } from '@inertiajs/react'
import {
    LayoutDashboard,
    BarChart2,
    PieChart,
    Users,
    ShoppingCart,
    Package,
    FileText,
    MessageSquare,
    Warehouse,
    Layers,
    Star,
    LogOut,
    Menu,
    X,
    ChevronDown,
    Bell,
} from 'lucide-react'

const NAV_SECTIONS = [
    {
        title: 'Overview',
        links: [
            { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
            { label: 'Analytics', href: '/admin/analytics', icon: PieChart },
            { label: 'Sales', href: '/admin/sales', icon: BarChart2 },
        ],
    },
    {
        title: 'Management',
        links: [
            { label: 'Users', href: '/admin/users', icon: Users },
            { label: 'Products', href: '/admin/products', icon: Package },
            {label: 'Product-Videos',href: '/admin/product-videos/', icon: Package },
            {label: 'Product-Images',href: '/admin/products/images/', icon: Package },

            {label: 'Grouped-Products',href: '/admin/product-groups/', icon: Package },
            {label: 'Staffs',href: '/admin/user/', icon: Users },


            { label: 'Categories', href: '/admin/categories', icon: Layers },
            { label: 'Reviews', href: '/admin/reviews', icon: Star },
            { label: 'Warehouse', href: '/admin/warehouse', icon: Warehouse },
            { label: 'Reports', href: '/admin/reports', icon: FileText },

        ],
    },
    {
        title: 'Notifications',
        links: [
            { label: 'Transaction', href: '/admin/transactions', icon: ShoppingCart },
            { label: 'Messages', href: '/admin/support', icon: MessageSquare },
            { label: 'Customers', href: '/admin/customers', icon: Users },
        ],
    },
]

export default function AdminLayout({ children, user }) {
    const [isOpen, setIsOpen] = useState(false)
    const { url } = usePage()

    const toggleSidebar = () => setIsOpen(prev => !prev)

    const logout = () => router.post('/accounts/logout/')

    const NavLink = ({ href, icon: Icon, label }) => {
        const isActive = url.startsWith(href)
        return (
            <Link
                href={href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    isActive
                        ? 'bg-white text-[#2f365f]'
                        : 'text-white hover:bg-[#3d446f]'
                }`}
            >
                <Icon className="w-5 h-5" />
                {label}
            </Link>
        )
    }

    return (
        <div className="flex h-screen bg-[#f5f6fa]">
            {/* Sidebar */}
            <div
                className={`fixed md:static z-40 top-0 left-0 h-full w-64 bg-[#2f365f] text-white transform transition-transform duration-300 ${
                    isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
                }`}
            >
                <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
                    <h2 className="text-2xl font-bold">
                        <div className='mt-4 text-center text-white text-lg font-bold'>
                            <Link href="/" className='hover:underline text-white'>View Site</Link>
                        </div>
                    </h2>
                    <button onClick={toggleSidebar} className="md:hidden">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <nav className="px-4 py-6 space-y-6 overflow-y-auto h-[calc(100%-180px)]">
                    {NAV_SECTIONS.map(section => (
                        <div key={section.title}>
                            <p className="uppercase text-xs text-gray-400 mb-2">{section.title}</p>
                            <div className="space-y-1">
                                {section.links.map(link => (
                                    <NavLink key={link.href} {...link} />
                                ))}
                            </div>

                        </div>
                    ))}
                </nav>

                {/* User Info & Logout */}
                {user && (
                    <div className="absolute bottom-0 w-full px-4 py-4 border-t border-white/10 bg-[#2f365f]">
                        <div className="flex items-center gap-3">
                            <img
                                src={user.avatar || `https://i.pravatar.cc/40?u=${user.username}`}
                                alt={user.username}
                                className="w-10 h-10 rounded-full border-2 border-white"
                            />
                            <div className="flex-1">
                                <p className="text-sm font-semibold">{user.username}</p>
                                <p className="text-xs text-gray-300">{user.role}</p>
                            </div>
                            <ChevronDown className="w-4 h-4 text-white" />
                        </div>
                        <button
                            onClick={logout}
                            className="w-full mt-3 flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white py-2 px-3 rounded text-sm"
                        >
                            <LogOut className="w-4 h-4" /> Logout
                        </button>
                    </div>
                )}
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col w-full">
                {/* Topbar for mobile */}
                <div className="md:hidden flex items-center justify-between bg-white px-4 py-3 shadow">
                    <button onClick={toggleSidebar}>
                        <Menu className="w-6 h-6 text-gray-600" />
                    </button>
                    <div className="flex items-center gap-4">
                        <Bell className="w-5 h-5 text-gray-600" />
                        <button
                            onClick={logout}
                            className="flex items-center gap-2 text-sm bg-orange-500 text-white px-3 py-1.5 rounded"
                        >
                            <LogOut className="w-4 h-4" /> Logout
                        </button>
                    </div>
                </div>

                <main className="p-6 overflow-y-auto flex-1">{children}</main>
            </div>
        </div>
    )
}
