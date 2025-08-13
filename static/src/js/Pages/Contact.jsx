import React, { useState } from 'react';

export default function ContactPage() {
    const [formData, setFormData] = useState({ name: '', email: '', message: '' });
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // TODO: hook up to backend/email service
        console.log('Contact form submitted:', formData);
        setSubmitted(true);
    };

    return (
        <div className="bg-white text-gray-800 mt-20">
            {/* Hero Section */}
            <section className="bg-gradient-to-r from-pink-200 via-purple-200 to-indigo-200 py-20">
                <div className="max-w-4xl mx-auto text-center px-6">
                    <h1 className="text-5xl font-extrabold mb-4">Get in Touch</h1>
                    <p className="text-lg mb-8">
                        Whether you have questions about our products, portrait services, or anything else, we're here to help.
                    </p>
                </div>
            </section>

            {/* Contact Info */}
            <section className="py-16 px-6">
                <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
                    <div>
                        <h3 className="text-xl font-semibold mb-2">Email Us</h3>
                        <p>support@yourbrand.com</p>
                    </div>
                    <div>
                        <h3 className="text-xl font-semibold mb-2">Call Us</h3>
                        <p>+1 (800) 123-4567</p>
                    </div>
                    <div>
                        <h3 className="text-xl font-semibold mb-2">Visit Us</h3>
                        <p>123 Beauty Lane<br />Art City, AC 12345</p>
                    </div>
                </div>
            </section>

            {/* Contact Form */}
            <section className="bg-gray-50 py-16 px-6">
                <div className="max-w-3xl mx-auto">
                    {submitted ? (
                        <div className="bg-green-100 border border-green-200 p-6 rounded-lg text-center">
                            <h2 className="text-2xl font-semibold mb-2">Thank you!</h2>
                            <p>We've received your message and will respond soon.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-lg">
                            <div className="mb-4">
                                <label htmlFor="name" className="block text-gray-700 mb-2">Name</label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:ring-2 focus:ring-pink-300"
                                />
                            </div>

                            <div className="mb-4">
                                <label htmlFor="email" className="block text-gray-700 mb-2">Email</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:ring-2 focus:ring-purple-300"
                                />
                            </div>

                            <div className="mb-6">
                                <label htmlFor="message" className="block text-gray-700 mb-2">Message</label>
                                <textarea
                                    id="message"
                                    name="message"
                                    rows="5"
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                    className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-indigo-600 text-white px-6 py-3 rounded-2xl font-semibold hover:opacity-90 transition"
                            >
                                Send Message
                            </button>
                        </form>
                    )}
                </div>
            </section>

            {/* Embedded Map */}
            <section className="py-16 px-6">
                <div className="max-w-4xl mx-auto">
                    <h2 className="text-3xl font-bold mb-4 text-center">Our Location</h2>
                    <div className="w-full h-64 rounded-lg overflow-hidden shadow-md">
                        <iframe
                            title="Our Location"
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.019338604841!2d-122.42067968468114!3d37.77851927975807!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8085808b8d0fbfcd%3A0xa0b3c1f1a9d1c2d3!2sBeauty+Studio!5e0!3m2!1sen!2sus!4v1620839187688!5m2!1sen!2sus"
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen=""
                            loading="lazy"
                        />
                    </div>
                </div>
            </section>
        </div>
    );
}
