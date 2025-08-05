import { Bar } from 'react-chartjs-2'
import React from 'react'
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js'

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
)

export function BarChart({ data }) {
    const chartData = {
        labels: data.map(item => item.title),
        datasets: [
            {
                label: 'Stock Quantity',
                data: data.map(item => item.stock_quantity),
                backgroundColor: '#f97316', // Tailwind orange-500
                borderRadius: 6,
                barThickness: 30,
            },
        ],
    }

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    color: '#374151',
                    font: { weight: 'bold' },
                },
            },
            title: {
                display: false,
            },
        },
        scales: {
            x: {
                ticks: { color: '#6b7280' },
                grid: { display: false },
            },
            y: {
                ticks: { color: '#6b7280' },
                grid: { color: '#e5e7eb' },
            },
        },
    }

    return <Bar data={chartData} options={options} />
}
