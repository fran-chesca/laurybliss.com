import React, { useEffect, useState } from 'react';
import DOMPurify from 'dompurify';
import {FiArrowLeft, FiChevronDown, FiShoppingCart} from "react-icons/fi";
import axios from 'axios';
import { useCurrency } from "./CurrencyContext.jsx";
import { useCart } from "./CartContext.jsx";
import { toast } from "react-hot-toast";
import {Link} from "@inertiajs/react"; // Assuming you're using react-hot-toast

const TestimonialCarousel = () => {
    const [videoData, setVideoData] = useState([]);
    const [selectedVideoIndex, setSelectedVideoIndex] = useState(null);
    const selectedVideo = selectedVideoIndex !== null ? videoData[selectedVideoIndex] : null;
    const [mainImage, setMainImage] = useState(null);
    const [addingToCart, setAddingToCart] = useState(false);
    const [showDescription, setShowDescription] = useState(false);

    const { selectedCurrency, convertAmount } = useCurrency();
    const { cart, setCart, setIsCartOpen } = useCart();

    // Load product videos
    useEffect(() => {
        axios.get('/products/api/product-videos/')
            .then(res => setVideoData(res.data))
            .catch(err => console.error("Failed to load product videos:", err));
    }, []);

    // Handle modal open/close
    useEffect(() => {
        if (selectedVideo) {
            document.body.classList.add('overflow-hidden');
            setMainImage(selectedVideo.image);
        } else {
            document.body.classList.remove('overflow-hidden');
        }
        return () => document.body.classList.remove('overflow-hidden');
    }, [selectedVideo]);

    // ✅ Cart logic
    const handleAddToCart = (product) => {
        const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);

        if (totalQuantity >= 10) {
            toast.error("Cart limit reached. You can only have up to 10 items.");
            return;
        }

        const existingItem = cart.find(item => item.id === product.id);

        if (existingItem) {
            if (totalQuantity + 1 > 10) {
                toast.error("Cart limit reached.");
                return;
            }

            setCart(cart.map(item =>
                item.id === product.id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            ));
        } else {
            setCart([
                ...cart,
                {
                    id: product.id,
                    title: product.title,
                    price: product.price,
                    image_url: product.image1 || product.image || (product.images && product.images[0]) || '',
                    quantity: 1,
                    size: '',
                    category: product.category?.name || 'Unknown',
                }
            ]);
        }

        setIsCartOpen?.(true); // Optional if your context provides this
        toast.success("Added to cart!",  { duration: 3000 });
    };

    const handlePrev = () => {
        if (selectedVideoIndex > 0) {
            setSelectedVideoIndex(selectedVideoIndex - 1);
            setMainImage(videoData[selectedVideoIndex - 1].image);
            setShowDescription(false);
        }
    };

    const handleNext = () => {
        if (selectedVideoIndex < videoData.length - 1) {
            setSelectedVideoIndex(selectedVideoIndex + 1);
            setMainImage(videoData[selectedVideoIndex + 1].image);
            setShowDescription(false);
        }
    };

    const [showCartView, setShowCartView] = useState(false);
    const [viewedProduct, setViewedProduct] = useState(null);


    return (
        <div className="py-10">
            {/* Video Carousel */}
            <div className="flex overflow-x-auto space-x-4 snap-x scroll-smooth px-4 hide-scrollbar">
                {videoData.map((video, index) => (
                    <div
                        key={index}
                        className="snap-start flex-shrink-0 w-[90%] sm:w-1/2 md:w-1/3 lg:w-1/5 relative bg-white rounded-lg overflow-hidden shadow-sm cursor-pointer hover:border-3 border-green-600"
                        onClick={() => setSelectedVideoIndex(index)}
                    >
                        <video autoPlay loop muted className="w-full h-full object-cover">
                            <source src={video.src} type="video/mp4" />
                        </video>
                        <div className="flex items-center bg-transparent justify-between mb-2 absolute bottom-1 left-2 z-20">
                            <div className="w-8 h-8 rounded flex items-center justify-center mr-2">
                                <img
                                    src={video.image}
                                    alt="Product"
                                    className="w-10 h-10 object-cover rounded"
                                />
                            </div>
                            <div className="text-black">
                                <h3 className="text-md font-bold">{video.title}</h3>
                                <div className="flex items-baseline justify-start mb-4">
                                    <span className="text-lg text-black">
                                        {convertAmount(video.price).toFixed(2)}
                                        <span className="ml-1">{selectedCurrency.symbol}</span>
                                    </span>
                                    {video.original && (
                                        <span className="ml-2 text-gray-400 line-through">
                                            {convertAmount(video.original).toFixed(2)}
                                            <span className="ml-1">{selectedCurrency.symbol}</span>
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {selectedVideo && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">

                    {/* Left Chevron */}
                    {selectedVideoIndex > 0 && (
                        <button
                            onClick={handlePrev}
                            className="absolute left-4 md:left-8 top-1/2 transform -translate-y-1/2 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 z-50"
                        >
                            <FiChevronDown className="rotate-90 text-3xl text-gray-800" />
                        </button>
                    )}

                    {/* Right Chevron */}
                    {selectedVideoIndex < videoData.length - 1 && (
                        <button
                            onClick={handleNext}
                            className="absolute right-4 md:right-8 top-1/2 transform -translate-y-1/2 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 z-50"
                        >
                            <FiChevronDown className="-rotate-90 text-3xl text-gray-800" />
                        </button>
                    )}
                    <div className="bg-white rounded-lg shadow-lg max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col md:flex-row relative">
                        <button
                            onClick={() => {
                                setSelectedVideoIndex(null);
                                window.location.reload(); // Force full page refresh
                            }}
                            className="absolute top-3 right-3 text-gray-500 hover:text-black text-2xl font-bold z-10"
                        >
                            &times;
                        </button>

                        {/* Video */}
                        <div className="md:w-1/2 bg-black flex items-center justify-center max-h-[90vh]">
                            <video
                                src={selectedVideo.src}
                                controls
                                autoPlay
                                className="w-full h-full object-contain"
                            />
                        </div>

                        {/* Details */}
                        <div className="md:w-1/2 p-6 flex flex-col space-y-4 overflow-y-auto max-h-[90vh]">
                            {!showCartView ? (
                                <>
                                    {viewedProduct && (
                                        <div className="flex items-center mb-2 cursor-pointer" onClick={() => {
                                            setViewedProduct(null);
                                            setMainImage(null);
                                        }}>
                                            <FiArrowLeft className="text-xl mr-2 text-gray-600 hover:text-black" />
                                            <span className="text-gray-700 hover:text-black text-sm font-medium">Back to main product</span>
                                        </div>
                                    )}

                                    <img
                                        src={mainImage || (viewedProduct?.image) || selectedVideo.image}
                                        alt={(viewedProduct?.title) || selectedVideo.title}
                                        className="w-full h-60 object-cover rounded mt-5"
                                    />

                                    {selectedVideo.images?.length > 0 && (
                                        <div className="flex justify-center gap-2 mt-2">
                                            {selectedVideo.images.map((img, idx) => (
                                                <div
                                                    key={idx}
                                                    onClick={() => setMainImage(img.image)}
                                                    className={`w-2 h-2 rounded-full border border-gray-300 cursor-pointer ${
                                                        mainImage === img.image ? 'bg-black' : 'bg-gray-300'
                                                    }`}
                                                />
                                            ))}
                                        </div>
                                    )}

                                    <h2 className="text-xl font-bold">{(viewedProduct ?? selectedVideo).title}</h2>

                                    <div className="flex items-baseline justify-start mb-4">
                                          <span className="text-xl text-black">
                                              {convertAmount((viewedProduct ?? selectedVideo).price).toFixed(2)}
                                              <span className="ml-1">{selectedCurrency.symbol}</span>
                                          </span>
                                        {(viewedProduct ?? selectedVideo).original && (
                                            <span className="ml-2 text-gray-400 line-through">
                                                {convertAmount((viewedProduct ?? selectedVideo).original).toFixed(2)}
                                                <span className="ml-1">{selectedCurrency.symbol}</span>
                                            </span>
                                        )}
                                    </div>



                                    {/* Buttons */}
                                    <div className="mt-4 flex items-center space-x-2">
                                        <Link
                                            href={`/products/${selectedVideo.slug}`}
                                            className="bg-gray-100 text-black py-2 px-6 rounded hover:bg-gray-200"
                                        >
                                            More info
                                        </Link>

                                        <button
                                            className="bg-orange-500 text-white py-2 px-6 rounded hover:bg-orange-600 flex items-center justify-center min-w-[120px]"
                                            onClick={async () => {
                                                setAddingToCart(true);
                                                await new Promise((res) => setTimeout(res, 500));
                                                handleAddToCart(selectedVideo);
                                                setAddingToCart(false);
                                            }}
                                            disabled={addingToCart}
                                        >
                                            {addingToCart ? (
                                                <svg
                                                    className="animate-spin h-5 w-5 text-white"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <circle
                                                        className="opacity-25"
                                                        cx="12"
                                                        cy="12"
                                                        r="10"
                                                        stroke="currentColor"
                                                        strokeWidth="4"
                                                    ></circle>
                                                    <path
                                                        className="opacity-75"
                                                        fill="currentColor"
                                                        d="M4 12a8 8 0 018-8v8z"
                                                    ></path>
                                                </svg>
                                            ) : (
                                                'Add to Cart'
                                            )}
                                        </button>

                                        {/* Cart Icon */}
                                        <div className="relative">
                                            <button
                                                className="bg-gray-100 text-black py-2 px-4 rounded hover:bg-gray-200 relative"
                                                onClick={() => setShowCartView(!showCartView)}
                                            >
                                                <FiShoppingCart className="text-green-500 text-xl cursor-pointer w-6 h-6" />
                                                {cart.length > 0 && (
                                                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                                                        {cart.reduce((sum, item) => sum + item.quantity, 0)}
                                                    </span>
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <div className="mt-6 border border-gray-300 px-4 py-2 bg-gray-200">
                                        <div
                                            className="flex items-center justify-between w-full cursor-pointer"
                                            onClick={() => setShowDescription(!showDescription)}
                                        >
                                            <h3 className="text-lg font-semibold">Description</h3>
                                            <FiChevronDown
                                                className={`text-2xl transition-transform duration-300 ${
                                                    showDescription ? 'rotate-180' : ''
                                                }`}
                                            />
                                        </div>
                                        {showDescription && (
                                            <div
                                                className="mt-3 text-sm text-gray-600 prose max-w-none"
                                                dangerouslySetInnerHTML={{
                                                    __html: DOMPurify.sanitize((viewedProduct ?? selectedVideo).description || 'No description available.')
                                                }}
                                            />
                                        )}

                                    </div>

                                    {/* You may like */}
                                    {   !viewedProduct && selectedVideo?.related && selectedVideo.related.length > 0 && (
                                        <div className="mt-6">
                                            <h3 className="text-xl font-semibold mb-3">You may like</h3>
                                            <div className="grid grid-cols-2 gap-4 mt-4">
                                                {selectedVideo.related.slice(0, 10).map((item, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="cursor-pointer text-center"
                                                        onClick={() => {
                                                            setViewedProduct(item);     // preview the clicked product
                                                            setMainImage(item.image);   // set its image
                                                        }}
                                                    >
                                                        <img
                                                            src={item.image}
                                                            alt={item.title}
                                                            className="w-full h-36 object-contain"
                                                        />
                                                        <p className="text-sm mt-2">{item.title}</p>
                                                        <div className="flex justify-center items-center gap-2 text-sm">
                                                              <span className="text-black font-medium">
                                                                  {convertAmount(item.price).toFixed(2)}
                                                                  <span className="ml-1">{selectedCurrency.symbol}</span>
                                                              </span>
                                                            {item.original && (
                                                                <span className="text-gray-400 line-through text-xs">
                                                                    {convertAmount(item.original).toFixed(2)}
                                                                    <span className="ml-1">{selectedCurrency.symbol}</span>
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <>
                                    <h2 className="text-2xl font-bold mb-4">Your Cart</h2>
                                    {cart.length === 0 ? (
                                        <div>
                                            <p>Your cart is empty.</p>
                                            <div className="flex items-center mb-2 cursor-pointer" onClick={() => setShowCartView(false)}>
                                                <FiArrowLeft className="text-xl mr-2 text-gray-600 hover:text-black" />
                                                <span className="text-gray-700 hover:text-black text-sm font-medium">Back to main product</span>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-4 overflow-y-auto">
                                            {cart.map((item, idx) => (
                                                <div
                                                    key={idx}
                                                    className="flex items-center justify-between border-b border-gray-300 pb-2"
                                                >
                                                    <img
                                                        src={item.image_url|| item.image || (item.images && item.images[0]) || ''}
                                                        alt={item.title}
                                                        className="w-16 h-16 object-cover rounded"
                                                    />
                                                    <div className="flex-1 px-3">
                                                        <h4 className="text-sm font-semibold">{item.title}</h4>
                                                        <p className="text-xs text-gray-500">
                                                            {item.quantity} × {selectedCurrency.symbol}
                                                            {convertAmount(item.price).toFixed(2)}
                                                        </p>
                                                    </div>
                                                    <p className="text-sm font-bold">
                                                        {(convertAmount(item.price) * item.quantity).toFixed(2)}
                                                        <span className="ml-1">{selectedCurrency.symbol}</span>
                                                    </p>
                                                </div>
                                            ))}
                                            <div className="mt-4 flex justify-between items-center pt-4">
                                                <span className="font-semibold text-lg">Total:</span>
                                                <span className="text-lg font-bold">
                                                    {selectedCurrency.symbol}
                                                    {cart
                                                        .reduce(
                                                            (total, item) =>
                                                                total + item.quantity * convertAmount(item.price),
                                                            0
                                                        )
                                                        .toFixed(2)}
                                                </span>
                                            </div>
                                            <button
                                                className="bg-orange-500 text-white py-2 px-6 rounded hover:bg-orange-600 w-full mt-4"
                                                onClick={() => {
                                                    window.location.href = '/checkout'; // This will reload the page
                                                }}
                                            >
                                                Proceed to Checkout
                                            </button>

                                            <div className="flex items-center mb-2 cursor-pointer" onClick={() => setShowCartView(false)}>
                                                <FiArrowLeft className="text-xl mr-2 text-gray-600 hover:text-black" />
                                                <span className="text-gray-700 hover:text-black text-sm font-medium">Back to main product</span>
                                            </div>

                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default TestimonialCarousel;
