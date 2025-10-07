// src/components/AppLayout.jsx
import React, { useState, useEffect } from 'react';
import { usePage, router } from '@inertiajs/react';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import ShopSidebar from './ShopSidebar.jsx';
import CartSidebar from './CartSidebar.jsx';
import { Toaster } from 'react-hot-toast';
import { useCart } from './CartContext.jsx';
import GlobalLoadingProvider from './GlobalLoadingProvider.jsx';
import FlashHandler from './FlashHandler.jsx';
import AssistantWidget from './AssistantWidget.jsx';


import {FilterProvider} from "./FilterContext.jsx";
export default function AppLayout({ children }) {
    const pageProps = usePage().props;
    console.log('All props:', pageProps);  // Debug all props

    // Correct access pattern:
    const authUser = pageProps.auth?.user;
    const inertiaUrl = pageProps.url;
    const { products = [] } = usePage().props;
    const filteredProducts = products.slice(0, 10);
    // Normalize pathname without trailing slash
    const getPathname = () => {
        if (typeof window !== 'undefined') {
            return window.location.pathname.replace(/\/+$/, '');
        }
        return inertiaUrl
            ? new URL(inertiaUrl, 'http://dummy').pathname.replace(/\/+$/, '')
            : '/';
    };
    const pathname = getPathname();

    const [isCartOpen, setIsCartOpen] = useState(false);
    const { cart, setCart } = useCart();

    // Patterns for routes where we want NO Navbar or Footer
    const hideLayoutPatterns = [
        /^\/checkout$/,
        /^\/dashboard$/,
        /^\/maya$/,
        /^\/users\/profile$/,
        /^\/users\/orders$/,
        /^\/users\/wishlist$/,
        /^\/users\/inbox$/,
        /^\/users\/support$/,
        /^\/users\/assistant$/,
        /^\/users\/comments$/,
        /^\/users\/profile\/edit$/,
        /^\/users\/profile\/password$/,
        /^\/users\/profile\/password$/,
        /^\/users\/settings\/privacy$/,









        /^\/products\/\d+\/review$/,         // the “write a review” form
        /^\/products\/\d+\/review\/thanks$/, // the confirmation page
        /^\/products\/\d+\/review-updated$/, // <-- add this line for review-updated
        /^\/admin\/dashboard$/,
        /^\/admin\/products$/,
        /^\/admin\/warehouse$/,
        /^\/admin\/customers$/,
        /^\/admin\/reports$/,
        /^\/admin\/analytics$/,
        /^\/admin\/transactions$/,
        /^\/admin\/support$/,

        /^\/admin\/sales$/,
        /^\/admin\/orders$/,
        /^\/admin\/users$/,
        /^\/admin\/users\/create$/,
        /^\/admin\/users\/\d+\/edit$/,
        /^\/admin\/users\/\d+/,
        /^\/admin\/user$/,
        /^\/admin\/user\/create$/,
        /^\/admin\/user\/\d+\/edit$/,






        /^\/admin\/settings$/,
        //admin product/create
        /^\/admin\/products\/create$/,
        /^\/admin\/products\/\d+\/edit$/,
        /^\/admin\/products\/\d+\/detail$/,
        /^\/admin\/products\/images$/,
        /^\/admin\/product-videos$/,
        /^\/admin\/product-videos\/create$/,


        /^\/admin\/product-groups$/,
        /^\/admin\/product-groups\/create$/,
        /^\/admin\/product-groups\/\d+\/detail$/,
        /^\/admin\/product-groups\/\d+\/edit$/,


        //accounts
        /^\/accounts\/login$/,
        /^\/accounts\/signup$/,
        /^\/accounts\/profile$/,
        /^\/accounts\/pending$/,
        /^\/accounts\/email-sent$/,

        //admin/categories
        /^\/admin\/categories$/,
        /^\/admin\/categories\/\d+\/edit$/,
        /^\/admin\/categories\/create$/,


        //admin/reviews
        /^\/admin\/reviews$/,
        /^\/admin\/reviews\/\d+\/edit$/,
        /^\/admin\/reviews\/create$/,
        /^\/admin\/reviews\/\d+$/,

        //admin/transactions
        /^\/admin\/transactions$/,
        /^\/admin\/transactions\/\d+\/edit$/,
        //admin/transactions/5/
        /^\/admin\/transactions\/\d+$/,









        /^\/reviews\/\d+\/update\/$/,  // matches /reviews/<review_id>/update/
        /^\/reviews\/\d+\/delete\/$/,  // matches /reviews/<review_id>/delete/
        /^\/[^/]+\/review\/$/,         // matches /<slug>/review/
        /^\/products\/[^/]+\/review$/  // keeps your existing product review pattern
    ];


    const shouldHideLayout = hideLayoutPatterns.some((rx) =>
        rx.test(pathname)
    );
    const isShopAllPage = pathname.startsWith('/products');

    useEffect(() => {
        const onStart = () => setIsCartOpen(false);
        router.on('start', onStart);
        return () => {
            router.off('start', onStart);
        };
    }, []);

    const handleRemoveFromCart = (id) => {
        setCart((prev) => prev.filter((item) => item.id !== id));
    };
    const { flash } = usePage().props;



    return (
        <>
            <GlobalLoadingProvider>
                <FilterProvider>
                        {!shouldHideLayout && (
                            <Navbar auth={authUser} setIsCartOpen={setIsCartOpen} />
                        )}

                        <Toaster position="top-center" />

                        <main className="bg-gray-50 min-h-screen overflow-x-clip">
                            {React.cloneElement(children, { isCartOpen, setIsCartOpen })}
                        </main>

                        {!shouldHideLayout && <Footer />}

                        {isCartOpen &&
                            (cart.length > 0 ? (
                                <ShopSidebar
                                    isOpen={isCartOpen}
                                    onClose={() => setIsCartOpen(false)}
                                    cart={cart}
                                    setCart={setCart}
                                    handleRemoveFromCart={handleRemoveFromCart}
                                />
                            ) : (
                                <CartSidebar
                                    isOpen={isCartOpen}
                                    onClose={() => setIsCartOpen(false)}
                                    filteredProducts={filteredProducts}
                                />
                            ))}
                        <AssistantWidget />
                    </FilterProvider>
            </GlobalLoadingProvider>

        </>
    );
}
