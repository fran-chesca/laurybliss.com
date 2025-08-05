import React from 'react'
import { Pie } from 'react-chartjs-2'
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
} from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

export function PieChart({ data }) {
    const chartData = {
        labels: data.map(item => item.role),
        datasets: [
            {
                label: 'User Roles',
                data: data.map(item => item.count),
                backgroundColor: ['#3b82f6', '#ef4444', '#10b981'],
                borderColor: '#ffffff',
                borderWidth: 2,
            },
        ],
    }

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'right',
                labels: {
                    color: '#374151',
                    font: {
                        size: 14,
                        weight: 'bold',
                    },
                },
            },
            tooltip: {
                backgroundColor: '#1f2937',
                titleColor: '#f9fafb',
                bodyColor: '#f9fafb',
            },
        },
    }

    return <Pie data={chartData} options={options} />
}
