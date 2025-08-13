import React from 'react';
import { Link } from '@inertiajs/react';

export default function AboutPage() {
    return (
        <div className="bg-white text-gray-800 mt-20">
            {/* Hero Section */}
            <section className="bg-gradient-to-r from-pink-200 via-purple-200 to-indigo-200 py-20">
                <div className="max-w-4xl mx-auto text-center px-6">
                    <h1 className="text-5xl font-extrabold mb-4">Beauty & Art, Curated for You</h1>
                    <p className="text-lg mb-8">
                        At <span className="font-semibold text-yellow-600">LAURYBLISS</span>, we bring together premium cosmetics and personalized portrait services to help you look and feel your best.
                    </p>
                    <Link href="/products" className="bg-pink-500 text-white px-8 py-3 rounded-2xl shadow-lg hover:opacity-90 transition">
                        Shop Now
                    </Link>
                </div>
            </section>

            {/* Our Story */}
            <section className="py-16 px-6">
                <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
                    <div>
                        <h2 className="text-3xl font-bold mb-4">Our Story</h2>
                        <p className="mb-4">
                            Founded in 2025 by makeup artist & photographer Jane Doe, our brand was born out of a passion for self-expression through beauty and art. What started as a small studio shoot has blossomed into an online boutique offering handcrafted cosmetics and custom portrait experiences worldwide.
                        </p>
                        <p>
                            We believe every face tells a story, and every product enhances your unique canvas. From ethically sourced pigments to expert photography sessions, we ensure excellence in every detail.
                        </p>
                    </div>
                    <div>
                        <img src="/static/images/dev5.jpg" alt="Our Story" className="rounded-2xl shadow-md object-cover w-full h-100" />
                    </div>
                </div>
            </section>

            {/* Mission & Values */}
            <section className="bg-gray-50 py-16 px-6">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-3xl font-bold mb-8">Our Mission & Values</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="p-6 bg-white rounded-2xl shadow">
                            <h3 className="text-xl font-semibold mb-2">Quality First</h3>
                            <p>We source only the finest ingredients and use professional-grade equipment for flawless results.</p>
                        </div>
                        <div className="p-6 bg-white rounded-2xl shadow">
                            <h3 className="text-xl font-semibold mb-2">Creativity & Self-Expression</h3>
                            <p>We celebrate individuality and encourage you to express your true self through color and light.</p>
                        </div>
                        <div className="p-6 bg-white rounded-2xl shadow">
                            <h3 className="text-xl font-semibold mb-2">Sustainability & Care</h3>
                            <p>Eco-friendly packaging and cruelty-free formulations are at the heart of everything we do.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Team */}
            <section className="py-16 px-6">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-3xl font-bold mb-8">Meet the Team</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                        <div className="flex flex-col items-center">
                            <img src="/images/team-jane.jpg" alt="Jane Doe" className="w-32 h-32 rounded-full mb-4 object-cover" />
                            <h4 className="font-semibold">Jane Doe</h4>
                            <p className="text-gray-600">Founder & Lead Artist</p>
                        </div>
                        <div className="flex flex-col items-center">
                            <img src="/images/team-john.jpg" alt="John Smith" className="w-32 h-32 rounded-full mb-4 object-cover" />
                            <h4 className="font-semibold">John Smith</h4>
                            <p className="text-gray-600">Head Photographer</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Call to Action */}
            <section className="bg-gradient-to-r from-purple-200 to-pink-200 py-16 text-center">
                <h2 className="text-4xl font-bold mb-4">Ready for Your Transformation?</h2>
                <p className="mb-8">Explore our collection of luxury cosmetics or book your personalized portrait session today.</p>
                <div className="space-x-4">
                    <button className="bg-indigo-600 text-white px-6 py-3 rounded-2xl hover:opacity-90 transition">Browse Products</button>
                    <button className="bg-green-600 text-white px-6 py-3 rounded-2xl hover:opacity-90 transition">Book a Session</button>
                </div>
            </section>
        </div>
    );
}
