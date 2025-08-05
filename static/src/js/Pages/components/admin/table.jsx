import React from 'react';

export function Table({ children, className = '' }) {
    return <table className={`min-w-full ${className}`}>{children}</table>;
}
export function TableHeader({ children }) { return <thead>{children}</thead>; }
export function TableBody({ children })   { return <tbody>{children}</tbody>; }
export function TableRow({ children, className = '' }) { return <tr className={className}>{children}</tr>; }
export function TableHead({ children, className = '' }) { return <th className={`px-4 py-2 ${className}`}>{children}</th>; }
export function TableCell({ children, className = '' }) { return <td className={`px-4 py-2 ${className}`}>{children}</td>; }