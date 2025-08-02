import React from 'react'
import { Head, usePage, useForm } from '@inertiajs/react'


export default function Support() {
    const { support } = usePage().props;

    // 🛠️ Setup the form
    const { data, setData, post, processing, errors } = useForm({
        subject: '',
        message: '',
    });

    // 🛠️ Handle form submit
    const handleSubmit = (e) => {
        e.preventDefault();
        post('/support/contact'); // Replace this with the actual route for handling contact form submission
    };

    if (!support) {
        return <div>Loading support information...</div>;
    }

    return (
        <>
            <Head title="Support" />
            <div className="p-4 mt-20 max-w-4xl mx-auto space-y-8">
                <h1 className="text-2xl font-bold">{support.email}</h1>

                {/* Live Chat */}
                <section>
                    <h2 className="text-xl font-semibold mb-2">Live Chat</h2>
                    <p>Currently unavailable. Please use WhatsApp or email for faster response.</p>
                </section>

                {/* Contact Form */}
                <section>
                    <h2 className="text-xl font-semibold mb-2">Contact Support</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <input
                            type="text"
                            placeholder="Subject"
                            className="w-full border p-2 rounded"
                            value={data.subject}
                            onChange={(e) => setData('subject', e.target.value)}
                        />
                        {errors.subject && <p className="text-red-500">{errors.subject}</p>}

                        <textarea
                            placeholder="Your message"
                            className="w-full border p-2 rounded"
                            value={data.message}
                            onChange={(e) => setData('message', e.target.value)}
                        />
                        {errors.message && <p className="text-red-500">{errors.message}</p>}

                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-blue-600 text-white px-4 py-2 rounded"
                        >
                            Send Message
                        </button>
                    </form>
                </section>

                {/* FAQs */}
                <section>
                    <h2 className="text-xl font-semibold mb-2">FAQs</h2>
                    <ul className="list-disc list-inside">
                        <li><strong>Orders:</strong> How do I track my order?</li>
                        <li><strong>Wallet:</strong> How can I withdraw my balance?</li>
                        <li><strong>Technical:</strong> I'm not receiving confirmation emails.</li>
                    </ul>
                </section>

                {/* Feedback Section */}
                <section>
                    <h2 className="text-xl font-semibold mb-2">Submit Feedback</h2>
                    <p>We value your thoughts. Please share your feedback via the contact form above.</p>
                </section>

                {/* Escalation Option */}
                <section>
                    <h2 className="text-xl font-semibold mb-2">Need More Help?</h2>
                    <p>
                        If your issue is not resolved, you can <a href="/support/escalate" className="text-blue-600 underline">escalate it to our admin team</a>.
                    </p>
                </section>

                {/* Contact Info */}
                <section>
                    <h2 className="text-xl font-semibold mb-2">Other Contact Options</h2>
                    <ul className="space-y-2">
                        <li>
                            📧 Email: <a href={`mailto:${support.email}`} className="text-blue-600 underline">support@example.com</a>
                        </li>
                        <li>
                            📞 Phone: <a href={`tel:${support.phone}`} className="text-blue-600 underline">+237 600 123 456</a>
                        </li>
                        <li>
                            💬 WhatsApp:
                            <ul className="list-disc ml-6 mt-1">
                                <li>
                                    <a
                                        href={`https://wa.me/${support.whatsapp_number}`}
                                        target="_blank"
                                        className="text-green-600 underline"
                                    >
                                        Chat with Support Agent 1
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href={`https://wa.me/${support.whatsapp_number}`}
                                        target="_blank"
                                        className="text-green-600 underline"
                                    >
                                        Chat with Billing Agent
                                    </a>
                                </li>
                            </ul>
                        </li>
                    </ul>
                </section>
            </div>
        </>
    )
}
