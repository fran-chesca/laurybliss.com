import React from 'react';

export function Button({ children, onClick, size = 'base', variant = 'primary', className = '', ...rest }) {
    const sizes = {
        sm: 'text-sm px-3 py-1',
        base: 'text-base px-4 py-2',
        lg: 'text-lg px-6 py-3',
    }[size];

    const variants = {
        primary: 'bg-orange-500 hover:bg-orange-600 text-white',
        secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800',
        danger: 'bg-red-500 hover:bg-red-600 text-white',
    }[variant];

    return (
        <button
            onClick={onClick}
            className={`rounded-2xl font-medium focus:outline-none focus:ring ${sizes} ${variants} ${className}`}
            {...rest}
        >
            {children}
        </button>
    );
}
