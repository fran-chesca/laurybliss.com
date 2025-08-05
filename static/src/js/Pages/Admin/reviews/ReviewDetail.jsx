import React from 'react';
import AdminLayout from "../../../Layouts/AdminLayout.jsx";

export default function ReviewDetail({ review }) {
    return (
        <AdminLayout>
            <div className="max-w-3xl mx-auto bg-white p-6 rounded shadow">
                <h1 className="text-2xl font-bold mb-4 text-orange-500">Review Details</h1>

                <div className="mb-4">
                    <strong>Product:</strong> {review.product_title}
                </div>

                <div className="mb-4">
                    <strong>Reviewer:</strong> {review.author}
                </div>

                <div className="mb-4">
                    <strong>Rating:</strong> {review.rating}
                </div>

                <div className="mb-4">
                    <strong>Title:</strong> {review.review_title}
                </div>

                <div className="mb-4">
                    <strong>Description:</strong>
                    <p>{review.review_description}</p>
                </div>

                <div className="mb-4">
                    <strong>Comment:</strong>
                    <p>{review.comment}</p>
                </div>

                <div className="mb-4">
                    <strong>Age:</strong> {review.age || "N/A"}
                </div>

                <div className="mb-4">
                    <strong>Skin Type:</strong> {review.skin_type || "N/A"}
                </div>

                <div className="mb-4">
                    <strong>Concerns:</strong>
                    <ul className="list-disc list-inside">
                        {review.concerns?.map((c, idx) => (
                            <li key={idx}>{c}</li>
                        )) || <li>None</li>}
                    </ul>
                </div>

                <div className="mb-4">
                    <strong>Created At:</strong> {review.created_at}
                </div>

                {review.media_files.length > 0 && (
                    <div className="mt-6">
                        <h2 className="text-lg font-semibold mb-2">Attached Media</h2>
                        <div className="grid grid-cols-3 gap-4">
                            {review.media_files.map((media) => (
                                <div key={media.id}>
                                    <video controls className="w-full rounded" src={media.file_url} />
                                    <p className="text-xs text-gray-500">{media.uploaded_at}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
