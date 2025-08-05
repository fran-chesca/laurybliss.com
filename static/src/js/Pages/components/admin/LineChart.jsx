import { Bar, Line } from 'react-chartjs-2'
import React from 'react'
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js'

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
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

export function LineChart({ data }) {
    const chartData = {
        labels: data.map(item => item.month),
        datasets: [
            {
                label: 'Orders',
                data: data.map(item => item.order_count),
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                tension: 0.4,
                fill: true,
                pointRadius: 4,
                pointHoverRadius: 6,
            },
            {
                label: 'Revenue',
                data: data.map(item => item.revenue),
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.2)',
                tension: 0.4,
                fill: true,
                pointRadius: 4,
                pointHoverRadius: 6,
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

    return <Line data={chartData} options={options} />
}