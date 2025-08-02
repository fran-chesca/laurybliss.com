// src/pages/ReviewSubmissionPage.jsx
import React, { useRef, useState } from 'react';
import { Link, useForm, router } from '@inertiajs/react';

export default function ReviewSubmissionPage({ product }) {
    const fileInputRef = useRef(null);

    // limits
    const MAX_FILES = 3;
    const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB

    // form state
    const [reviewTitle, setReviewTitle] = useState('');
    const [reviewDescription, setReviewDescription] = useState('');
    const [selectedStar, setSelectedStar] = useState(5);
    const [hoveredStar, setHoveredStar] = useState(0);
    const [selectedConcerns, setSelectedConcerns] = useState([]);
    const [skinType, setSkinType] = useState('');
    const [mediaFiles, setMediaFiles] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [errors, setErrors] = useState({
        title: false,
        description: false
    });

    const { data, setData } = useForm({
        reviewTitle: '',
        reviewDescription: '',
        rating: 0,
        concerns: [],
        skinType: '',
        media: []
    });

    const concernOptions = [
        'Acne', 'Ageing', 'Pigmentation', 'Redness', 'Sensitivity',
        'Scarring', 'Blackheads', 'Dryness', 'Oiliness', 'Large Pores',
        'Wrinkles', 'Sun Damage', 'Irritation', 'Texture',
    ];
    const skinTypeOptions = ['Normal', 'Super Dry', 'Dry', 'Oily', 'Combination'];

    function getCookie(name) {
        const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
        return match ? match[2] : '';
    }

    const handleClick = () => {
        if (mediaFiles.length < MAX_FILES) fileInputRef.current.click();
    };

    const handleFileChange = e => {
        const files = Array.from(e.target.files);
        if (mediaFiles.length + files.length > MAX_FILES) {
            alert(`You can only upload up to ${MAX_FILES} files.`);
            e.target.value = '';
            return;
        }
        const tooBig = files.find(f => f.size > MAX_FILE_SIZE);
        if (tooBig) {
            alert(`"${tooBig.name}" exceeds 20 MB.`);
            e.target.value = '';
            return;
        }
        const previews = files.map(f => ({
            url: URL.createObjectURL(f),
            type: f.type.startsWith('video') ? 'video' : 'image',
            file: f
        }));
        setMediaFiles(prev => [...prev, ...previews]);
        setData('media', [...data.media, ...files]);
        e.target.value = '';
    };

    const handleRemove = urlToRemove => {
        setMediaFiles(prev => prev.filter(f => f.url !== urlToRemove));
        setData('media', data.media.filter(f => URL.createObjectURL(f) !== urlToRemove));
    };

    const handleConcernToggle = concern => {
        let updated = [...selectedConcerns];
        if (updated.includes(concern)) {
            updated = updated.filter(c => c !== concern);
        } else if (updated.length < 5) {
            updated.push(concern);
        }
        setSelectedConcerns(updated);
        setData('concerns', updated);
    };

    const handleSubmit = async e => {
        e.preventDefault();

        // Validate required fields
        const newErrors = {
            title: !reviewTitle.trim(),
            description: !reviewDescription.trim()
        };

        setErrors(newErrors);

        // If any required field is empty, stop submission
        if (newErrors.title || newErrors.description) {
            return;
        }

        const formData = new FormData();
        formData.append('reviewTitle', reviewTitle);
        formData.append('reviewDescription', reviewDescription);
        formData.append('rating', selectedStar);
        formData.append('concerns', JSON.stringify(selectedConcerns));
        formData.append('skinType', skinType);
        mediaFiles.forEach(m => formData.append('media', m.file));

        try {
            const res = await fetch(
                `/api/products/${product.slug}/submit-review/`,
                {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'X-CSRFToken': getCookie('csrftoken') },
                    body: formData,
                }
            );
            if (res.ok) {
                setShowModal(true);
            } else {
                console.error('Submit failed:', await res.text());
            }
        } catch (err) {
            console.error(err);
        }
    };

    // derive image & title
    const image = product.image || (product.images?.[0] ?? null);
    const title = product.title || product.name || '';

    return (
        <div className="bg-gray-800 min-h-screen">
            <div className="max-w-3xl mx-auto px-4 py-4 border-x border-gray-300 bg-white">
                <header className="border-b border-gray-200 mb-6">
                    <Link href="/" className="text-center text-4xl font-bold">
                        <img src="/static/images/Fichier 11-8.png" alt="LAURYBLISS Logo" className="h-15 w-auto ml-10"/>
                    </Link>
                </header>

                <main>
                    {/* product summary */}
                    <div className="flex items-start mb-6">
                        <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center mr-6">
                            {image && <img src={image} alt={title} className="max-h-full object-contain"/>}
                        </div>
                        <div>
                            <h2 className="text-2xl font-semibold mb-2">{title}</h2>
                            <div className="flex items-center mb-4 space-x-2">
                                {[1, 2, 3, 4, 5].map(star => {
                                    const isActive = hoveredStar >= star || (!hoveredStar && selectedStar >= star);
                                    return (
                                        <button
                                            key={star}
                                            type="button"
                                            onMouseEnter={() => setHoveredStar(star)}
                                            onMouseLeave={() => setHoveredStar(0)}
                                            onClick={() => setSelectedStar(star)}
                                            className="text-gray-300"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg"
                                                 className="w-8 h-8 transition-colors"
                                                 viewBox="0 0 24 24"
                                                 fill={isActive ? '#14532d' : 'none'}
                                                 stroke={isActive ? '#14532d' : '#9ca3af'}
                                                 strokeWidth={1.5}
                                                 strokeLinecap="round"
                                                 strokeLinejoin="round"
                                            >
                                                <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l2.316
                          7.16h7.497c.969 0 1.371 1.24.588 1.81l-6.06
                          4.404 2.316 7.16c.3.921-.755 1.688-1.54
                          1.13L12 19.347l-6.07 4.244c-.784.558-1.838-.209-1.539-1.13l2.316-7.16-6.06-4.404c-.783-.57-.38-1.81.588-1.81h7.497l2.316-7.16z"/>
                                            </svg>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Title */}
                        <div>
                            <label className="block mb-2 text-sm font-medium">
                                Review Title <span className="text-red-500">*</span>
                                {errors.title && <span className="text-red-500 text-xs ml-2">This field is required</span>}
                            </label>
                            <input
                                type="text"
                                value={reviewTitle}
                                onChange={e => {
                                    setReviewTitle(e.target.value);
                                    setErrors(prev => ({ ...prev, title: false }));
                                }}
                                className={`w-full p-2.5 border rounded-lg bg-gray-50 ${
                                    errors.title ? 'border-red-500' : 'border-gray-300'
                                }`}
                                required
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block mb-2 text-sm font-medium">
                                Review Description <span className="text-red-500">*</span>
                                {errors.description && <span className="text-red-500 text-xs ml-2">This field is required</span>}
                            </label>
                            <textarea
                                value={reviewDescription}
                                onChange={e => {
                                    setReviewDescription(e.target.value);
                                    setErrors(prev => ({ ...prev, description: false }));
                                }}
                                className={`w-full p-2.5 border rounded-lg bg-gray-50 h-64 ${
                                    errors.description ? 'border-red-500' : 'border-gray-300'
                                }`}
                                required
                            />
                        </div>

                        {/* Media upload */}
                        <div
                            onClick={handleClick}
                            className={`border border-gray-200 rounded-md p-4 bg-gray-50 flex items-center space-x-4 cursor-pointer min-h-[80px]
                ${mediaFiles.length >= MAX_FILES ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            <input
                                type="file"
                                multiple
                                accept="image/*,video/*"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                className="hidden"
                            />
                            {mediaFiles.length > 0 ? (
                                <div className="flex items-center space-x-2 overflow-x-auto">
                                    {mediaFiles.map((file, idx) => (
                                        <div key={idx} className="relative w-16 h-16 rounded overflow-hidden">
                                            {file.type === 'video'
                                                ? <video src={file.url} className="w-full h-full object-cover" controls muted/>
                                                : <img src={file.url} alt={`preview-${idx}`} className="w-full h-full object-cover"/>
                                            }
                                            <button
                                                onClick={e => {
                                                    e.stopPropagation();
                                                    handleRemove(file.url);
                                                }}
                                                className="absolute top-1 right-1 bg-gray-800 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center shadow"
                                            >×</button>
                                        </div>
                                    ))}
                                    <div className="bg-gray-200 p-3 rounded-md flex items-center justify-center w-16 h-16">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M21 15V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h14a2 2 0 002-2zM5 5h14v10H5V5zm14 14H5a2 2 0 01-2-2v-1h18v1a2 2 0 01-2 2zM8 11l2.03 2.71L13 10l4 5H5l3-4z"/>
                                        </svg>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="bg-gray-200 p-3 rounded-md">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M21 15V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h14a2 2 0 002-2zM5 5h14v10H5V5zm14 14H5a2 2 0 01-2-2v-1h18v1a2 2 0 01-2 2zM8 11l2.03 2.71L13 10l4 5H5l3-4z"/>
                                        </svg>
                                    </div>
                                    <div>
                                        <span className="block font-medium text-sm text-gray-800">Add Photos or Videos</span>
                                        <span className="block text-sm text-gray-600">Click here or drag to upload</span>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Age */}
                        <div>
                            <h3 className="text-lg font-semibold mb-2">How old are you? (Optional)</h3>
                            <select className="w-3/5 px-3 py-2 border border-gray-300 rounded-md">
                                <option>Select an option</option>
                                <option>18-24</option>
                                <option>25-30</option>
                                <option>31-40</option>
                                <option>41-45</option>
                                <option>46-50</option>
                                <option>51-55</option>
                                <option>56-60</option>
                                <option>Over 60</option>
                            </select>
                        </div>

                        {/* Concerns */}
                        <div>
                            <h3 className="text-lg font-semibold mb-1">What are your skin concerns? (Optional)</h3>
                            <p className="text-gray-700 mb-4">Choose up to 5 options</p>
                            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
                                {concernOptions.map(opt => {
                                    const sel = selectedConcerns.includes(opt);
                                    return (
                                        <button
                                            key={opt}
                                            type="button"
                                            onClick={() => handleConcernToggle(opt)}
                                            className={`px-2 py-1 border rounded text-left transition duration-200 ease-in-out
                        ${sel
                                                ? 'bg-green-900 text-white border-green-700 font-medium'
                                                : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                                            }`}
                                        >
                                            {opt}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Skin type */}
                        <div>
                            <h3 className="text-lg font-semibold mb-2">What is your skin type? (Optional)</h3>
                            <select
                                value={skinType}
                                onChange={e => setSkinType(e.target.value)}
                                className="w-3/5 px-3 py-2 border border-gray-300 rounded-md"
                            >
                                <option value="">Select an option</option>
                                {skinTypeOptions.map(t => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                        </div>

                        <div className="text-sm text-center text-gray-500 mt-6">
                            By continuing, you agree to our <a href="#" className="text-blue-600 underline">Terms and Conditions</a> and <a href="#" className="text-blue-600 underline">Privacy Policy</a>.
                        </div>

                        <button
                            type="submit"
                            disabled={!reviewTitle.trim() || !reviewDescription.trim()}
                            className={`w-full mt-4 px-4 py-3 text-lg font-semibold rounded ${
                                !reviewTitle.trim() || !reviewDescription.trim()
                                    ? 'bg-gray-300 cursor-not-allowed'
                                    : 'bg-green-900 text-white hover:bg-green-800'
                            }`}
                        >
                            Agree &amp; Submit
                        </button>
                    </form>
                </main>
            </div>

            {/* Confirmation Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/25 bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-8 max-w-sm text-center">
                        <h2 className="text-xl font-semibold mb-4">Thank you!</h2>
                        <p className="mb-6">Your review has been submitted successfully.</p>
                        <button
                            onClick={() => {
                                setShowModal(false);
                                router.get(`/products/${product.slug}`);
                            }}
                            className="px-6 py-2 bg-green-700 text-white rounded hover:bg-green-600"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}