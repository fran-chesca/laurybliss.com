import React from 'react';

const SuccessModal = ({ message }) => {
    return (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-transparent bg-opacity-50">
            <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm text-center animate-fade-in-down">
                <svg className="w-16 h-16 mx-auto text-green-500 mb-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                <h2 className="text-lg font-semibold text-gray-800">{message}</h2>
                <p className="text-sm text-gray-500 mt-2">We'll contact you for delivery.</p>
            </div>
        </div>
    );
};

export default SuccessModal;
