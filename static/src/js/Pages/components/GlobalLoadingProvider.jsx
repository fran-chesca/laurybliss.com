import React, { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';

export default function GlobalLoadingProvider({ children }) {
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const start = () => setLoading(true);
        const finish = () => setTimeout(() => setLoading(false), 300); // small delay for smooth UX

        router.on('start', start);
        router.on('finish', finish);

        return () => {
            router.off('start', start);
            router.off('finish', finish);
        };
    }, []);

    return (
        <>
            {loading && (
                <>
                    {/* Top Loading Bar */}
                    <div className="fixed top-0 left-0 w-full h-[3px] bg-blue-600 animate-pulse z-[9999]" />

                    {/* Fullscreen Overlay with Spinner */}
                    <div className="fixed inset-0 bg-white/20 backdrop-blur-sm flex items-center justify-center z-[9998]">
                        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                </>
            )}
            {children}
        </>
    );
}
