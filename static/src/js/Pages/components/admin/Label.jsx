import React from 'react';

export function Label({ children, className = '', ...props }) {
    return (
        <label {...props} className={`font-medium text-gray-700 ${className}`}>
            {children}
        </label>
    );
}