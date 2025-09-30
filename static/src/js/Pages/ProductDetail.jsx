// src/pages/ProductDetail.jsx

import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import ShopSidebar from './components/ShopSidebar.jsx';
import { useCart } from './components/CartContext.jsx';
import Navigation from 'swiper';
import SwiperCore from 'swiper';
import 'swiper/css';
import 'swiper/css/navigation';
import { useSpring, animated } from '@react-spring/web';
import { currencies, useCurrency } from './components/CurrencyContext.jsx';
import toast from "react-hot-toast";
import { Pencil, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Play, ThumbsUp, ThumbsDown } from 'lucide-react';
import { formatDistanceToNowStrict } from 'date-fns';
import DOMPurify from 'dompurify';


SwiperCore.use([Navigation]);

function AnimatedImage({ selectedImage, productTitle }) {
    const [styles, api] = useSpring(() => ({
        opacity: 1,
        transform: 'translateX(0)',
        from: { opacity: 0, transform: 'translateX(100px)' },
        reset: true,
    }));

    useEffect(() => {
        api.start({
            opacity: 1,
            transform: 'translateX(0)',
            reset: true,
            from: { opacity: 0, transform: 'translateX(100px)' },
        });
    }, [selectedImage, api]);

    return (
        <animated.img
            src={selectedImage}
            alt={productTitle}
            style={{
                ...styles,
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'contain', // or 'cover' if you prefer
                borderRadius: '0.5rem',
                boxShadow: '0 0 10px rgba(0,0,0,0.2)',
            }}
        />

    );
}

// Helper to calculate review stats
function getReviewStats(reviews) {
    const ratingCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let total = 0;
    let sum = 0;

    reviews.forEach((r) => {
        const rating = r.rating || 0;
        if (rating >= 1 && rating <= 5) {
            ratingCounts[rating] += 1;
            sum += rating;
            total += 1;
        }
    });

    const average = total ? (sum / total).toFixed(1) : "0.0";

    return { ratingCounts, average, total };
}


export default function ProductDetail({ setIsCartOpen, isCartOpen }) {
    const props = usePage().props || {};
    const product = props.data || {};
    const groupedProducts = props.groupedProducts || [];
    const relatedProducts = product.relatedProducts || [];
    const is_group = props.is_group || false;
    const { cart, setCart } = useCart();
    const cartItem = cart.find(item => item.id === product.id);
    const quantityInCart = cartItem ? cartItem.quantity : 0;

    const [selectedImage, setSelectedImage] = useState(
        product.images && product.images.length ? product.images[0] : product.image
    );
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const swiperRef = useRef(null);

    useEffect(() => {
        document.body.style.overflow = isCartOpen ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [isCartOpen]);

    const buildCartItem = (base) => ({
        id: base.id,
        title: base.title || base.name || '',
        image: base.image || (base.images && base.images[0]) || '',
        image_url: base.image_url || base.image || (base.images && base.images[0]) || '',
        price: base.price,
        quantity: 1,
        size: '',
    });

    const handleAddToCart = () => {
        setCart(prev => {
            const existing = prev.find(x => x.id === product.id);
            if (existing) {
                if (existing.quantity >= 10) {
                    toast.error(`You can only add up to 10 of this item to your cart.`);
                    return prev;
                }
                return prev.map(x =>
                    x.id === product.id ? { ...x, quantity: x.quantity + 1 } : x
                );
            } else {
                return [...prev, buildCartItem(product)];
            }
        });
        setIsCartOpen(true);
    };

    // Related‑products add-to-cart
    const handleAddRelated = item => {
        setCart(prev => {
            const existing = prev.find(x => x.id === item.id);
            if (existing) {
                if (existing.quantity >= 10) {
                    toast.error(`You can only add up to 10 of this item to your cart.`);
                    return prev;
                }
                return prev.map(x =>
                    x.id === item.id ? { ...x, quantity: x.quantity + 1 } : x
                );
            } else {
                return [...prev, buildCartItem(item)];
            }
        });
        setIsCartOpen(true);
    };

    const handleIncrementQuantity = () => {
        setCart(prev => {
            const existing = prev.find(x => x.id === product.id);
            if (existing && existing.quantity >= 10) {
                toast.error(`You can only add up to 10 of this item to your cart.`);
                return prev;
            }
            if (existing) {
                return prev.map(x =>
                    x.id === product.id ? { ...x, quantity: x.quantity + 1 } : x
                );
            } else {
                return [...prev, buildCartItem(product)];
            }
        });
    };

    const handleDecrementQuantity = () => {
        setCart(prev => {
            const existing = prev.find(x => x.id === product.id);
            if (!existing) return prev;
            if (existing.quantity > 1) {
                return prev.map(x =>
                    x.id === product.id ? { ...x, quantity: x.quantity - 1 } : x
                );
            }
            return prev.filter(x => x.id !== product.id);
        });
    };

    const totalCartQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    const handleCloseCart = () => setIsCartOpen(false);

    if (!product) {
        return <div>Loading...</div>;
    }

    const { selectedCurrency, setSelectedCurrency, convertAmount } = useCurrency();
    useEffect(() => {
        const code = localStorage.getItem('currency');
        const cur = currencies.find(c => c.code === code);
        if (cur) setSelectedCurrency(cur);
    }, []);
    useEffect(() => {
        localStorage.setItem('currency', selectedCurrency.code);
    }, [selectedCurrency]);

    const reviews = product.reviews || [];

    const [showFullDescription, setShowFullDescription] = useState(true);

    const media = reviews.flatMap((r) => r.media || []);
    const itemsPerPage = 6;
    const [page, setPage] = useState(0);
    const [playingVideo, setPlayingVideo] = useState(null);
    const [hovered, setHovered] = useState(false);

    const startIndex = page * itemsPerPage;
    const paginatedMedia = media.slice(startIndex, startIndex + itemsPerPage);
    const totalPages = Math.ceil(media.length / itemsPerPage);

    const handlePlay = (id) => {
        const video = document.getElementById(`video-${id}`);
        if (video) {
            video.play();
            setPlayingVideo(id);
        }
    };

    const handleEnded = () => {
        setPlayingVideo(null);
    };

    const [activeTab, setActiveTab] = useState('reviews');

    const [visibleReviews, setVisibleReviews] = useState(5);
    const [showAll, setShowAll] = useState(false);

    const handleToggleReviews = () => {
        if (showAll) {
            setVisibleReviews(5);     // Collapse back to 5
            setShowAll(false);
        } else {
            setVisibleReviews(reviews.length);  // Show all
            setShowAll(true);
        }
    };

    // Track local review states
    const [localReviews, setLocalReviews] = useState(() =>
        reviews.map(r => ({
            ...r,
            voted: null,
            helpful_count: r.helpful_count || 0,
            unhelpful_count: r.unhelpful_count || 0
        }))
    );

    const handleHelpfulClick = (reviewId, isHelpful) => {
        setLocalReviews(prev =>
            prev.map(review => {
                if (review.id !== reviewId) return review;

                // If already voted the same way, undo the vote
                if (review.voted === (isHelpful ? 'up' : 'down')) {
                    return {
                        ...review,
                        voted: null,
                        helpful_count: isHelpful ? review.helpful_count - 1 : review.helpful_count,
                        unhelpful_count: !isHelpful ? review.unhelpful_count - 1 : review.unhelpful_count
                    };
                }

                // If changing vote
                if (review.voted !== null) {
                    return {
                        ...review,
                        voted: isHelpful ? 'up' : 'down',
                        helpful_count: isHelpful ? review.helpful_count + 1 : review.helpful_count - 1,
                        unhelpful_count: !isHelpful ? review.unhelpful_count + 1 : review.unhelpful_count - 1
                    };
                }

                // New vote
                return {
                    ...review,
                    voted: isHelpful ? 'up' : 'down',
                    helpful_count: isHelpful ? review.helpful_count + 1 : review.helpful_count,
                    unhelpful_count: !isHelpful ? review.unhelpful_count + 1 : review.unhelpful_count
                };
            })
        );
    };

    const { ratingCounts, average, total } = getReviewStats(reviews);
    const starRating = parseFloat(average);
    const fullStars = Math.floor(starRating);
    const hasHalfStar = starRating - fullStars >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    const recommendPercent = Math.round((average / 5) * 100);




    return (
        <>
            <Head title={product.title} />
            <div className="bg-white min-h-screen">
                <div className="flex flex-col md:flex-row max-w-7xl mx-auto pt-6 md:pt-10 md:pb-4 px-0 md:px-6 bg-white mt-15">
                    {/* Image Gallery */}
                    <div className="md:w-1/2 p-4 mr-[-3rem] w-full">
                        <div className="relative w-full h-[20rem] md:w-[30rem] md:h-[30rem] bg-transparent">
                            <AnimatedImage selectedImage={selectedImage} productTitle={product.title} />
                        </div>
                        <div className="flex space-x-2 mt-8 cursor-pointer px-4 md:px-0">
                            {(product.images && product.images.length ? product.images : [product.image]).map((img, i) => (
                                <button
                                    key={i}
                                    onClick={() => setSelectedImage(img)}
                                    className={`rounded p-1 transition border ${
                                        selectedImage === img ? 'border-black' : 'border-transparent'
                                    }`}
                                >
                                    <img src={img} alt={`Thumbnail ${i}`} className="w-20 h-20 object-cover rounded" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Product Info */}
                    <div className="md:w-1/2 px-4 md:px-4 mt-6">
                        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">{product.title}</h1>
                        <p className="text-gray-700 mb-2">{product.introduction}</p>
                        <div className="text-2xl font-semibold text-yellow-600 mb-6">
                            {convertAmount(product.price).toFixed(2)}
                            <span className="ml-1">{selectedCurrency.symbol}</span>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center mb-6">
                            <button
                                className="border px-2 py-1"
                                onClick={handleDecrementQuantity}
                                disabled={quantityInCart === 0}
                            >
                                -
                            </button>
                            <span className="px-4">{quantityInCart}</span>
                            <button
                                className="border px-2 py-1"
                                onClick={handleIncrementQuantity}
                                disabled={quantityInCart >= 10}
                            >
                                +
                            </button>
                        </div>

                        {quantityInCart >= 10 && (
                            <p className="text-sm text-red-600 mt-2">
                                Maximum quantity reached: You can only add up to 10 of this item.
                            </p>
                        )}

                        <button
                            onClick={handleAddToCart}
                            disabled={quantityInCart >= 10}
                            className={`w-full bg-green-700 text-white py-2 font-bold uppercase hover:opacity-90 ${
                                quantityInCart >= 10 ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                        >
        <span className="relative z-20">
            {quantityInCart >= 10 ? 'Maximum Reached' : 'Add to Cart'}
        </span>
                            <span className="absolute inset-0 bg-white transform scale-x-0 origin-left transition-transform duration-300 ease-out group-hover:scale-x-100 z-0" />
                        </button>
                    </div>

                    <ShopSidebar
                        isOpen={isCartOpen}
                        onClose={handleCloseCart}
                        cart={cart}
                        setCart={setCart}
                        handleRemoveFromCart={(id) => setCart(prev => prev.filter(item => item.id !== id))}
                    />
                </div>

                <div className="mb-4 border border-gray-300 rounded p-4 bg-white m-10">
                    <div className="flex items-center justify-between cursor-pointer" onClick={() => setShowFullDescription(!showFullDescription)}>
                        <h2 className="text-lg font-semibold">Description</h2>
                        {showFullDescription ? (
                            <ChevronUp className="w-5 h-5" />
                        ) : (
                            <ChevronDown className="w-5 h-5" />
                        )}
                    </div>

                    <div
                        className={`transition-all duration-300 ease-in-out overflow-hidden ${
                            showFullDescription ? 'max-h-[1000px] mt-4' : 'max-h-0'
                        }`}
                    >
                        <div
                            className="prose max-w-none text-gray-700"
                            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(product.description || '') }}
                        />
                    </div>
                </div>

                {is_group && groupedProducts.length > 0 && (
                    <section className="my-10">
                        <h2 className="text-3xl font-bold mb-6 text-center">Products in this Group</h2>
                        <div>
                            {groupedProducts.map((prod, index) => {
                                const isEven = index % 2 === 0;
                                return (
                                    <div
                                        key={prod.id}
                                        className={`flex flex-col lg:flex-row items-center bg-white min-h-[24rem] border-t border-b border-gray-300 ${
                                            isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'
                                        }`}
                                    >
                                        {/* Text Section */}
                                        <div className="flex-1 pl-30">
                                            <h3 className="text-2xl font-bold mb-4">{prod.title}</h3>
                                            <p className="text-gray-700 text-base mb-4">{prod.introduction}</p>
                                            <Link
                                                href={`/products/${prod.slug}`}
                                                className="inline-block px-6 py-2 bg-black text-white font-semibold rounded hover:bg-gray-800 transition"
                                            >
                                                DETAIL
                                            </Link>
                                        </div>

                                        {/* Image Section */}
                                        <div className="w-full lg:w-1/2">
                                            <Link href={`/products/${prod.slug}`}>
                                                <img
                                                    src={prod.image}
                                                    alt={prod.title}
                                                    className="w-full h-100 object-cover"
                                                />
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}



                {/* Reviews Section */}
                <section className="max-w-full mx-auto px-8 mt-10 ">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between gap-6 mb-6">
                        {/* Rating summary */}
                        <div className="flex flex-col w-full md:w-1/3">
                            <div className="flex items-center space-x-2 text-2xl font-bold">
                                <span>{starRating}</span> {/* This replaces old 'average' */}
                                <div className="flex items-center text-2xl">
                                    {[...Array(fullStars)].map((_, i) => (
                                        <span key={`full-${i}`} className="text-green-700">★</span>
                                    ))}
                                    {hasHalfStar && <span className="text-green-700">☆</span>}
                                    {[...Array(emptyStars)].map((_, i) => (
                                        <span key={`empty-${i}`} className="text-gray-400">★</span>
                                    ))}
                                </div>
                                <span className="text-base text-gray-600">Based on {total} reviews</span>
                            </div>

                            {/* Rating breakdown */}
                            <div className="mt-4 space-y-1 text-sm text-gray-600">
                                {[5, 4, 3, 2, 1].map((star) => {
                                    const count = ratingCounts[star] || 0;

                                    return (
                                        <div key={star} className="flex items-center space-x-2">
                                            <span className="tect-black font-bold">{star}</span>
                                            <span className={`w-4 ${count > 0 ? 'text-green-700' : 'text-gray-400'}`}>
                                              ★
                                            </span>
                                            <div className="w-full bg-gray-200 rounded h-2">
                                                <div
                                                    className="bg-yellow-500 h-2 rounded"
                                                    style={{
                                                        width: total > 0 ? `${(count / total) * 100}%` : '0%',
                                                    }}
                                                />
                                            </div>
                                            <span className="w-6 text-right">{count}</span>
                                        </div>
                                    );
                                })}
                            </div>

                        </div>

                        {/* Recommendation + Images */}
                        <div className="w-full md:w-2/3 flex flex-col items-center justify-start">
                            <p className="text-xl font-semibold text-green-700 mb-2">
                                {recommendPercent}% would recommend this product
                            </p>
                            <div
                                className="relative w-full"
                                onMouseEnter={() => setHovered(true)}
                                onMouseLeave={() => setHovered(false)}
                            >
                                <div className="flex space-x-2 overflow-x-auto pb-2 w-full">
                                    {paginatedMedia.map((m, idx) => {
                                        const mediaId = startIndex + idx;
                                        return m.type === 'video' ? (
                                            <div key={idx} className="relative w-30 h-30 mt-2 group">
                                                <video
                                                    id={`video-${mediaId}`}
                                                    src={m.url}
                                                    className="w-full h-full object-cover rounded"
                                                    preload="metadata"
                                                    muted
                                                    onEnded={handleEnded}
                                                />
                                                {playingVideo !== mediaId && (
                                                    <div className="absolute inset-0 flex items-center justify-center">
                                                        <button
                                                            onClick={() => handlePlay(mediaId)}
                                                            className="bg-black bg-opacity-60 p-2 rounded-full"
                                                        >
                                                            <Play className="w-5 h-5 text-white" />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <img
                                                key={idx}
                                                src={m.url}
                                                alt="Review media"
                                                className="w-30 h-30 object-cover rounded mt-2"
                                            />
                                        );
                                    })}
                                </div>

                                {/* Chevron Left */}
                                {hovered && page > 0 && (
                                    <button
                                        onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
                                        className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-green-600 text-white p-2 z-10 rounded-full shadow-lg"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </button>
                                )}

                                {/* Chevron Right */}
                                {hovered && page + 1 < totalPages && (
                                    <button
                                        onClick={() => setPage((prev) => Math.min(prev + 1, totalPages - 1))}
                                        className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-green-600 text-white p-2 z-10 rounded-full shadow-lg"
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex items-center justify-between border-b mb-4">
                        {/* Tabs */}
                        <div className="flex space-x-4">
                            <button
                                className={`px-4 py-2 font-semibold ${
                                    activeTab === 'reviews'
                                        ? 'border-b-2 border-black text-black'
                                        : 'text-gray-500 hover:text-black'
                                }`}
                                onClick={() => setActiveTab('reviews')}
                            >
                                Reviews ({reviews.length})
                            </button>
                        </div>

                        {/* Write a Review Button */}
                        <div>
                            {product.can_review ? (
                                <a
                                    href={`/products/${product.slug}/review/?image=${encodeURIComponent(selectedImage)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center px-4 py-2 text-sm font-medium text-white bg-black rounded hover:bg-gray-800"
                                >
                                    <Pencil className="w-4 h-4 mr-2" /> Write a Review
                                </a>
                            ) : (
                                <Link href="/login" className="text-sm text-blue-600">
                                    Log in to write a review
                                </Link>
                            )}
                        </div>
                    </div>
                    {/* Tab Content */}
                    {/* Tab Content */}
                    {activeTab === 'reviews' && (
                        <div className="mt-4 space-y-4">
                            {localReviews.length > 0 ? (
                                localReviews.slice(0, visibleReviews).map((review) => (
                                    <div key={review.id} className="border border-gray-200 rounded-lg p-6 bg-white flex gap-6">
                                        {/* Left Column - User Profile */}
                                        <div className="flex flex-col items-center w-24 flex-shrink-0">
                                            <div className="w-16 h-16 rounded-full bg-green-300 flex items-center justify-center text-green-600 font-bold text-2xl mb-2">
                                                {review.user.split(' ').map(n => n[0]).join('').toUpperCase()}
                                            </div>
                                            <div className="text-center">
                                                <p className="font-medium text-gray-800">{review.user}</p>
                                                <div className="flex justify-center items-center mt-1 space-x-1">
                                                    {[...Array(5)].map((_, i) => (
                                                        <span key={i} className={i < review.rating ? "text-yellow-500 text-xl" : "text-gray-300 text-xl"}>★</span>
                                                    ))}
                                                </div>
                                                <div className="text-xs text-gray-500 mt-1">
                                                    {formatDistanceToNowStrict(new Date(review.created_at), { addSuffix: true })}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right Column - Content */}
                                        <div className="flex-1">
                                            <h4 className="font-bold text-lg text-gray-800 mb-2">{review.title}</h4>
                                            <p className="text-gray-600 mb-4">{review.description}</p>

                                            {review.media?.length > 0 && (
                                                <div className="flex flex-wrap gap-3 mb-4">
                                                    {review.media.map((m) =>
                                                        m.type === 'video' ? (
                                                            <video
                                                                key={m.id}
                                                                src={m.url}
                                                                controls
                                                                className="w-42 h-32 rounded-lg object-cover border border-gray-200"
                                                            />
                                                        ) : (
                                                            <img
                                                                key={m.id}
                                                                src={m.url}
                                                                alt="Review media"
                                                                className="w-42 h-32 rounded-lg object-cover border border-gray-200"
                                                            />
                                                        )
                                                    )}
                                                </div>
                                            )}

                                            {/* Helpful buttons section - This is where the new code goes */}
                                            <div className="mt-2 flex justify-end w-full">
                                                <div className="flex items-center space-x-4 text-sm text-gray-600">
                                                    <span>Was this helpful?</span>
                                                    <button
                                                        onClick={() => handleHelpfulClick(review.id, true)}
                                                        className={`flex items-center space-x-1 ${review.voted === 'up' ? 'text-green-600' : 'hover:text-green-600'}`}
                                                    >
                                                        <ThumbsUp className="w-4 h-4" />
                                                        <span>{review.helpful_count}</span>
                                                    </button>
                                                    <button
                                                        onClick={() => handleHelpfulClick(review.id, false)}
                                                        className={`flex items-center space-x-1 ${review.voted === 'down' ? 'text-red-600' : 'hover:text-red-600'}`}
                                                    >
                                                        <ThumbsDown className="w-4 h-4" />
                                                        <span>{review.unhelpful_count}</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-600">No reviews yet. Be the first to write one!</p>
                            )}
                            {localReviews.length > 5 && (
                                <div className="flex justify-center mt-6">
                                    <button
                                        onClick={handleToggleReviews}
                                        className="px-6 py-2 bg-green-700 text-white rounded hover:bg-green-700 transition"
                                    >
                                        {showAll ? 'Show Less' : 'Show More'}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                </section>

                {relatedProducts.length > 0 && (
                    <div className="mt-12">
                        <h2 className="text-3xl text-center font-bold mb-6">
                            Related Products
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:mx-10 mb-6">
                            {relatedProducts.map((item) => {
                                // pick correct URL
                                const url = item.is_group
                                    ? `/product-groups/${item.slug}`
                                    : `/products/${item.slug}`;

                                const save_amount =
                                    item.original_price && item.original_price > item.price
                                        ? item.original_price - item.price
                                        : null;

                                return (
                                    <div
                                        key={`${item.is_group ? 'G' : 'P'}-${item.id}`}
                                        className="rounded-lg overflow-hidden shadow-sm w-full bg-white relative"
                                    >
                                        <div className="absolute top-1 left-1 flex flex-col items-start space-y-0.5 z-20 w-max">
                                            {item.is_new && (
                                                <span className="bg-green-700 text-white text-xs px-2 py-1 rounded">
                  NEW
                </span>
                                            )}
                                            {item.is_best && (
                                                <span className="bg-black text-white text-xs px-2 py-1 rounded">
                  BEST
                </span>
                                            )}
                                            {save_amount > 0 && (
                                                <span className="bg-red-600 text-white text-xs px-2 py-1 rounded inline-block">
                                                    SAVE {parseFloat(save_amount).toFixed(2)}{selectedCurrency.symbol}
                                                  </span>
                                            )}
                                        </div>

                                        <Link href={`/products/${item.slug}`}>
                                            <img
                                                src={item.image}
                                                alt={item.title}
                                                className="w-full h-48 object-cover transition duration-300"
                                            />
                                        </Link>

                                        <div className="p-4">
                                            <Link href={`/products/${item.slug}`} className="block">
                                                <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                                            </Link>
                                            <p className="text-sm text-gray-600">
                                                {item.category?.name}
                                            </p>

                                            <div className="flex items-center text-sm text-gray-600 mb-2 justify-center">
                                                {[...Array(5)].map((_, i) => (
                                                    <span
                                                        key={i}
                                                        className={
                                                            i < Math.round(item.rating)
                                                                ? 'text-green-500 mr-1'
                                                                : 'text-gray-300 mr-1'
                                                        }
                                                    >
                    ★
                  </span>
                                                ))}
                                                <span>{item.reviews_count || 0} Reviews</span>
                                            </div>

                                            <div className="flex items-baseline justify-center mb-4">
                <span className="text-xl font-bold text-yellow-600">
                  {convertAmount(item.price).toFixed(2)}
                    <span className="ml-1">
                    {selectedCurrency.symbol}
                  </span>
                </span>
                                                {item.original_price && (
                                                    <span className="ml-2 text-gray-400 line-through">
                    {convertAmount(item.original_price).toFixed(2)}
                                                        <span className="ml-1">
                      {selectedCurrency.symbol}
                    </span>
                  </span>
                                                )}
                                            </div>

                                            <button
                                                onClick={() => handleAddRelated(item)}
                                                className="w-full py-2 border uppercase font-bold relative overflow-hidden group"
                                            >
                                                <span className="relative z-10 group-hover:text-white transition">Add to cart</span>
                                                <span className="absolute inset-0 bg-green-700 scale-x-0 origin-left group-hover:scale-x-100 transition-transform duration-300"></span>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}



            </div>
        </>
    );
}
