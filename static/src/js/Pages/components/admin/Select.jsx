import React from 'react';

export function Select({ children, className = '', ...props }) {
    return (
        <select
            {...props}
            className={`border rounded px-3 py-2 focus:outline-none focus:ring ${className}`}
        >
            {children}
        </select>
    );
}

export const SelectTrigger = Select;
export const SelectValue = ({ children, ...props }) => <>{children}</>;
export const SelectContent = ({ children }) => <>{children}</>;
export const SelectItem = ({ value, children }) => (
    <option value={value}>{children}</option>
);