import React, { useState, useEffect } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import UserLayout from '../../Layouts/UserLayout.jsx';

export default function Comments() {
  const { flash, comments: initialComments, errors = {}, old = {} } = usePage().props;

  const [comments, setComments] = useState(initialComments || []);

  const { data, setData, post, processing, reset } = useForm({
    rating: old?.rating || 5,
    comment: old?.comment || '',
  });

  const [showSuccess, setShowSuccess] = useState(false);

  const handleRatingClick = (value) => {
    setData('rating', Number(value));
  };

  const submit = (e) => {
    e.preventDefault();

    if (!data.comment.trim()) return;
    if (data.comment.length > 500) return;

    post('/dashboard/comments/', {
      onSuccess: () => {
        setShowSuccess(true);

        // Hide success message after 3 seconds
        setTimeout(() => {
          setShowSuccess(false);

          // Add the new comment to the list only after the success message disappears
          setComments(prev => [
            {
              rating: data.rating,
              comment: data.comment,
              created_at: new Date().toLocaleString(), // temporary timestamp
            },
            ...prev
          ]);

          reset(); // reset form after comment is added
        }, 3000);
      },
      onError: (err) => {
        console.log('Erreur:', err);
      }
    });

  };


  return (
      <UserLayout>
        <Head title="Mes Commentaires" />
        <div className="flex min-h-screen bg-gray-100">
          <main className="flex-1 p-6">

            {showSuccess && (
                <div className="bg-green-100 text-green-800 p-3 rounded mb-4">
                  Merci pour votre retour !
                </div>
            )}

            <div className="bg-white p-6 rounded-lg shadow-md max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold mb-4">Donnez votre avis sur la plateforme</h2>

              <form onSubmit={submit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Votre note</label>
                  <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            type="button"
                            key={star}
                            onClick={() => handleRatingClick(star)}
                            className={`text-2xl focus:outline-none ${data.rating >= star ? 'text-yellow-400' : 'text-gray-300'} hover:text-yellow-500 transition`}
                            aria-label={`Donner ${star} étoiles`}
                        >
                          ★
                        </button>
                    ))}
                  </div>
                  {errors?.rating && <p className="text-red-500 text-sm">{errors.rating}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Votre commentaire</label>
                  <textarea
                    rows="5"
                    maxLength={500}
                    value={data.comment}
                    onChange={(e) => setData('comment', e.target.value.slice(0, 500))}
                    className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-300"
                    placeholder="Exprimez votre opinion sur notre plateforme..."
                    />
                  <div className={`text-sm mt-1 ${data.comment.length >= 500 ? 'text-red-500' : 'text-gray-500'}`}>
                    {data.comment.length} / 500 caractères
                  </div>
                      {errors.comment && <p className="text-red-500 text-sm">{errors.comment}</p>}
                </div>

                <button
                    type="submit"
                    disabled={processing || data.comment.trim().length === 0}
                    className={`px-6 py-2 rounded transition ${processing || data.comment.trim().length === 0 ? 'bg-green-300 cursor-not-allowed' : 'bg-green-600 hover:bg-green-500 text-white'}`}
                >
                  {processing ? 'Envoi...' : 'Envoyer'}
                </button>
              </form>

              <div className="mt-10">
                <h3 className="text-lg font-semibold mb-3">Vos anciens avis</h3>
                {comments.length > 0 ? (
                    comments.map((c, idx) => (
                        <div key={idx} className="bg-gray-50 border p-4 rounded mb-2">
                          <div>{'★'.repeat(c.rating)}{'☆'.repeat(5 - c.rating)}</div>
                          <p className="text-gray-700">{c.comment}</p>
                          <p className="text-xs text-gray-400">{c.created_at}</p>
                        </div>
                    ))
                ) : (
                    <div className="bg-gray-50 border p-4 rounded">
                      <p className="text-sm text-gray-700 italic">Aucun avis pour le moment.</p>
                    </div>
                )}

              </div>
            </div>
          </main>
        </div>
      </UserLayout>
  );
}
