import React from 'react'
import { cn } from '../../../lib/utils' // Optional: utility for conditional classes if needed

export function StatCard({ title, value, icon, color }) {
    return (
        <div className="bg-white rounded-xl shadow-md flex items-center justify-between p-4 transition hover:shadow-lg">
            <div>
                <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
                <p className="text-2xl font-bold text-gray-800">{value}</p>
            </div>
            <div className={cn('text-3xl', color)}>{icon}</div>
        </div>
    )
}
