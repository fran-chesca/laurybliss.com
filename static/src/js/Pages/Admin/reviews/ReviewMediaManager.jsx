import React, { useState } from 'react';
import { router } from '@inertiajs/react';

export default function ReviewMediaManager({ reviewId, existingMedia }) {
    const [mediaFiles, setMediaFiles] = useState(existingMedia || []);
    const [uploading, setUploading] = useState(false);

    const handleFileChange = (e) => {
        const files = e.target.files;
        if (!files.length) return;

        const formData = new FormData();
        for (let file of files) {
            formData.append('media', file);
        }

        setUploading(true);

        router.post(`/admin/reviews/${reviewId}/media/upload/`, formData, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: (page) => {
                if (page.props.uploaded) {
                    setMediaFiles([...mediaFiles, ...page.props.uploaded]);
                }
            },
            onFinish: () => setUploading(false),
        });
    };

    const handleDelete = (mediaId) => {
        if (!confirm("Are you sure you want to delete this media file?")) return;

        router.visit(`/admin/reviews/media/${mediaId}/delete/`, {
            method: 'get',
            preserveScroll: true,
            onSuccess: () => {
                setMediaFiles(mediaFiles.filter(file => file.id !== mediaId));
            }
        });
    };

    return (
        <div className="mt-6">
            <h2 className="text-lg font-semibold mb-2">Review Media</h2>

            <input
                type="file"
                multiple
                onChange={handleFileChange}
                className="mb-4"
                disabled={uploading}
            />

            {uploading && <p className="text-sm text-gray-500 mb-2">Uploading...</p>}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {mediaFiles.map(file => (
                    <div key={file.id} className="relative border rounded p-2">
                        {file.file_url.endsWith('.mp4') ? (
                            <video controls src={file.file_url} className="w-full h-32 object-cover" />
                        ) : (
                            <img src={file.file_url} alt="review" className="w-full h-32 object-cover" />
                        )}
                        <button
                            onClick={() => handleDelete(file.id)}
                            className="absolute top-1 right-1 text-red-600 text-xs bg-white px-2 py-1 rounded"
                        >
                            ✕
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
