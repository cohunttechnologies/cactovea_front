"use client";

import { motion, useScroll } from "framer-motion";
import { Stamp, Package, MoveRight, User, Mail, Building2, Phone, Hash, MessageSquare, Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useRef, useState, useEffect, useCallback } from "react";
import Script from "next/script";

const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!;

declare global {
    interface Window {
        grecaptcha: {
            ready: (cb: () => void) => void;
            execute: (siteKey: string, options: { action: string }) => Promise<string>;
        };
    }
}

export default function CorporatePage() {
    const targetRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: targetRef,
    });

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        company: "",
        phone: "",
        quantity: "",
        message: "",
        website: "", // honeypot field - bots fill this, humans don't see it
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [statusMessage, setStatusMessage] = useState("");
    const [focusedField, setFocusedField] = useState<string | null>(null);
    const [submitCount, setSubmitCount] = useState(0);
    const formLoadTime = useRef(Date.now());

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        // Clear error on change
        if (errors[name]) {
            setErrors((prev) => { const next = { ...prev }; delete next[name]; return next; });
        }
    };

    const validate = (): boolean => {
        const newErrors: Record<string, string> = {};

        // Name validation
        const trimmedName = formData.name.trim();
        if (!trimmedName) {
            newErrors.name = "Name is required";
        } else if (trimmedName.length < 2) {
            newErrors.name = "Name must be at least 2 characters";
        } else if (!/^[a-zA-Z\s.''-]+$/.test(trimmedName)) {
            newErrors.name = "Please enter a valid name";
        }

        // Email validation
        const trimmedEmail = formData.email.trim().toLowerCase();
        if (!trimmedEmail) {
            newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
            newErrors.email = "Please enter a valid email";
        } else {
            const freeProviders = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "aol.com", "mail.com", "yandex.com", "protonmail.com"];
            const domain = trimmedEmail.split("@")[1];
            if (freeProviders.includes(domain)) {
                newErrors.email = "Please use your work email address";
            }
        }

        // Company validation
        const trimmedCompany = formData.company.trim();
        if (!trimmedCompany) {
            newErrors.company = "Company name is required";
        } else if (trimmedCompany.length < 2) {
            newErrors.company = "Company name must be at least 2 characters";
        }

        // Phone validation (optional but must be valid if provided)
        const trimmedPhone = formData.phone.trim();
        if (trimmedPhone && !/^[+]?[\d\s()-]{7,15}$/.test(trimmedPhone)) {
            newErrors.phone = "Please enter a valid phone number";
        }

        // Message validation
        const trimmedMessage = formData.message.trim();
        if (!trimmedMessage) {
            newErrors.message = "Please tell us about your project";
        } else if (trimmedMessage.length < 20) {
            newErrors.message = "Please provide more details (at least 20 characters)";
        } else if (/(http|www\.|\.com\/|\.net\/|bit\.ly)/i.test(trimmedMessage)) {
            newErrors.message = "Links are not allowed in the message";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) return;

        // Honeypot check - if bot filled hidden field, silently pretend success
        if (formData.website) {
            setStatus("success");
            setStatusMessage("Your inquiry has been submitted successfully!");
            return;
        }

        // Time-based check - if form submitted in under 3 seconds, likely a bot
        if (Date.now() - formLoadTime.current < 3000) {
            setStatus("error");
            setStatusMessage("Please take a moment to fill out the form properly.");
            return;
        }

        // Rate limit - max 3 submissions per session
        if (submitCount >= 3) {
            setStatus("error");
            setStatusMessage("Too many submissions. Please try again later.");
            return;
        }

        setStatus("loading");

        try {
            const recaptchaToken = await window.grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: "corporate_inquiry" });

            const res = await fetch("/api/corporate-inquiry", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.name.trim(),
                    email: formData.email.trim().toLowerCase(),
                    company: formData.company.trim(),
                    phone: formData.phone.trim(),
                    quantity: formData.quantity,
                    message: formData.message.trim(),
                    recaptchaToken,
                }),
            });

            const data = await res.json();

            if (res.ok) {
                setStatus("success");
                setStatusMessage(data.message);
                setSubmitCount((c) => c + 1);
                setFormData({ name: "", email: "", company: "", phone: "", quantity: "", message: "", website: "" });
            } else {
                setStatus("error");
                setStatusMessage(data.error);
            }
        } catch {
            setStatus("error");
            setStatusMessage("Something went wrong. Please try again.");
        }
    }, [formData, submitCount]);

    return (
        <div className="bg-[#F4F4F4] min-h-screen">
            <Script
                src={`https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`}
                strategy="lazyOnload"
            />

            {/* 1. HERO SECTION - Split Layout */}
            <section className="relative min-h-[90vh] flex flex-col lg:flex-row">
                {/* Left Content */}
                <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-20 bg-[#F4F1EA]">
                    <div className="max-w-xl">
                        <motion.span
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-[#5C7A65] font-bold tracking-[0.2em] text-xs uppercase mb-6 block"
                        >
                            Cactovea Corporate
                        </motion.span>
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="text-5xl lg:text-7xl font-serif font-medium text-[#1A1A1A] leading-[1.1] mb-8"
                        >
                            Gifts That Define <br />
                            <span className="italic text-[#5C7A65]">Distinction.</span>
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 }}
                            className="text-lg text-gray-600 mb-10 max-w-md leading-relaxed"
                        >
                            Elevate your brand's gesture with certified vegan leather accessories. Sustainable, timeless, and impeccably crafted for the modern professional.
                        </motion.p>
                        <motion.a
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8 }}
                            href="#inquire"
                            className="group inline-flex items-center gap-3 text-[#1A1A1A] font-bold uppercase tracking-wider text-sm border-b-2 border-[#1A1A1A] pb-1 hover:text-[#5C7A65] hover:border-[#5C7A65] transition-colors"
                        >
                            Start Your Inquiry <MoveRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </motion.a>
                    </div>
                </div>

                {/* Right Image */}
                <div className="w-full lg:w-1/2 h-[50vh] lg:h-auto relative overflow-hidden">
                    <motion.img
                        initial={{ scale: 1.1 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&q=80"
                        alt="Corporate Meeting"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/10"></div>
                </div>
            </section>

            {/* 2. SCROLLING MARQUEE */}
            <div className="bg-[#1A1A1A] text-white py-6 overflow-hidden whitespace-nowrap border-y border-white/10">
                <div className="inline-flex animate-marquee">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <span key={i} className="mx-8 font-serif italic text-2xl opacity-80 flex items-center gap-6">
                            Sustainable Luxury <span className="w-2 h-2 rounded-full bg-[#5C7A65]"></span>
                            Corporate Solutions <span className="w-2 h-2 rounded-full bg-[#5C7A65]"></span>
                            Ethical Gifting <span className="w-2 h-2 rounded-full bg-[#5C7A65]"></span>
                        </span>
                    ))}
                </div>
            </div>

            {/* 3. THE INTERACTIVE PROCESS */}
            <section className="py-24 px-4 bg-white" ref={targetRef}>
                <div className="container mx-auto max-w-6xl">
                    <div className="text-center mb-20">
                        <h2 className="text-3xl lg:text-4xl font-serif font-bold text-[#1A1A1A] mb-4">The Art of Customization</h2>
                        <p className="text-gray-500">From our atelier to your office in three seamless steps.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Step 1 */}
                        <div className="group relative bg-[#FAFAFA] rounded-2xl p-10 hover:shadow-xl transition-shadow duration-500">
                            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 transition-transform">
                                <span className="font-serif text-2xl font-bold text-[#1A1A1A]">01</span>
                            </div>
                            <h3 className="text-xl font-bold mb-3">Choose Your Canvas</h3>
                            <p className="text-gray-500 mb-8 max-w-xs">Select from our range of premium vegan leather totes, sleeves, and desktop accessories.</p>
                            <div className="bg-white p-4 rounded-lg shadow-inner">
                                <img src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80" className="w-full h-40 object-cover mix-blend-multiply" alt="Bag" />
                            </div>
                        </div>

                        {/* Step 2 */}
                        <div className="group relative bg-[#FAFAFA] rounded-2xl p-10 hover:shadow-xl transition-shadow duration-500">
                            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 transition-transform">
                                <Stamp className="w-6 h-6 text-[#5C7A65]" />
                            </div>
                            <h3 className="text-xl font-bold mb-3">Add Your Identity</h3>
                            <p className="text-gray-500 mb-8 max-w-xs">Precise embossing of your company logo or individual recipient initials.</p>
                            <div className="bg-white p-4 rounded-lg shadow-inner relative overflow-hidden flex items-center justify-center">
                                <div className="absolute inset-0 bg-[#D4C4B7] opacity-20"></div>
                                <span className="font-serif font-bold text-3xl tracking-widest text-[#1A1A1A] opacity-30">LOGO</span>
                            </div>
                        </div>

                        {/* Step 3 */}
                        <div className="group relative bg-[#FAFAFA] rounded-2xl p-10 hover:shadow-xl transition-shadow duration-500">
                            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 transition-transform">
                                <Package className="w-6 h-6 text-[#5C7A65]" />
                            </div>
                            <h3 className="text-xl font-bold mb-3">Unbox the Experience</h3>
                            <p className="text-gray-500 mb-8 max-w-xs">Premium, plastic-free packaging that makes opening the gift an event in itself.</p>
                            <div className="bg-white p-4 rounded-lg shadow-inner">
                                <img src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80" className="w-full h-40 object-cover rounded" alt="Packaging" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. CURATED CATALOGUE CAROUSEL */}
            <section className="py-24 bg-[#1A1A1A] text-white overflow-hidden">
                <div className="container mx-auto px-4 mb-12 flex items-end justify-between">
                    <div>
                        <span className="text-[#5C7A65] font-bold tracking-[0.2em] text-xs uppercase mb-2 block">The Collection</span>
                        <h2 className="text-4xl font-serif font-bold">Curated for Business</h2>
                    </div>
                </div>

                {/* Horizontal Scroll Area */}
                <div className="flex overflow-x-auto gap-8 px-4 md:px-20 pb-10 scrollbar-hide snap-x">
                    {[
                        { name: "The Executive Tote", price: "For Senior Leadership", img: "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&q=80" },
                        { name: "Tech Folio", price: "For Remote Teams", img: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80" },
                        { name: "Travel Organizer", price: "For Client Gifts", img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80" },
                        { name: "Desk Mat", price: "For Workspace Upgrade", img: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80" },
                        { name: "Classic Wallet", price: "For Event Swag", img: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80" },
                    ].map((item, i) => (
                        <div key={i} className="min-w-75 md:min-w-100 snap-center group cursor-pointer">
                            <div className="h-100 md:h-125 overflow-hidden mb-6 relative">
                                <img src={item.img} alt={item.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100" />
                            </div>
                            <h3 className="text-2xl font-serif">{item.name}</h3>
                            <p className="text-gray-400 text-sm mt-1 uppercase tracking-wider">{item.price}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 5. INQUIRY FORM */}
            <section id="inquire" className="py-24 bg-linear-to-b from-white to-[#F4F1EA] relative overflow-hidden">
                {/* Background decoration */}
                <div className="absolute top-0 left-0 w-72 h-72 bg-[#5C7A65]/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#5C7A65]/5 rounded-full translate-x-1/3 translate-y-1/3" />

                <div className="container mx-auto px-4 max-w-5xl relative">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-center mb-16"
                    >
                        <span className="text-[#5C7A65] font-bold tracking-[0.2em] text-xs uppercase mb-4 block">Get In Touch</span>
                        <h2 className="text-4xl lg:text-5xl font-serif text-[#1A1A1A] mb-6">
                            Let&apos;s Create Something <br /> <span className="italic text-[#5C7A65]">Exceptional.</span>
                        </h2>
                        <p className="text-gray-500 text-lg max-w-md mx-auto">Send us a brief, and we&apos;ll craft a personalized proposal within 48 hours.</p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="bg-white rounded-3xl shadow-2xl shadow-black/5 p-8 md:p-12 lg:p-16 border border-gray-100"
                    >
                        {status === "success" ? (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-center py-16"
                            >
                                <div className="w-20 h-20 bg-[#5C7A65]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <CheckCircle2 className="w-10 h-10 text-[#5C7A65]" />
                                </div>
                                <h3 className="text-3xl font-serif text-[#1A1A1A] mb-4">Thank You!</h3>
                                <p className="text-gray-500 text-lg max-w-md mx-auto">{statusMessage}</p>
                                <button
                                    onClick={() => setStatus("idle")}
                                    className="mt-8 text-[#5C7A65] font-semibold underline underline-offset-4 hover:text-[#4a6553] transition-colors"
                                >
                                    Submit another inquiry
                                </button>
                            </motion.div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-8" noValidate>
                                {/* Honeypot - hidden from humans, bots will fill it */}
                                <div className="absolute -left-[9999px]" aria-hidden="true">
                                    <input type="text" name="website" tabIndex={-1} autoComplete="off" value={formData.website} onChange={handleChange} />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Name */}
                                    <div>
                                        <div className="relative group">
                                            <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${errors.name ? "text-red-400" : focusedField === "name" ? "text-[#5C7A65]" : "text-gray-500"}`}>
                                                <User className="w-5 h-5" />
                                            </div>
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                onFocus={() => setFocusedField("name")}
                                                onBlur={() => setFocusedField(null)}
                                                placeholder="Your Name *"
                                                className={`w-full pl-12 pr-4 py-4 bg-[#FAFAFA] border-2 rounded-xl text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:bg-white transition-all duration-300 ${errors.name ? "border-red-300 focus:border-red-400" : "border-transparent focus:border-[#5C7A65]"}`}
                                            />
                                        </div>
                                        {errors.name && <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.name}</p>}
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <div className="relative group">
                                            <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${errors.email ? "text-red-400" : focusedField === "email" ? "text-[#5C7A65]" : "text-gray-500"}`}>
                                                <Mail className="w-5 h-5" />
                                            </div>
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                onFocus={() => setFocusedField("email")}
                                                onBlur={() => setFocusedField(null)}
                                                placeholder="Work Email *"
                                                className={`w-full pl-12 pr-4 py-4 bg-[#FAFAFA] border-2 rounded-xl text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:bg-white transition-all duration-300 ${errors.email ? "border-red-300 focus:border-red-400" : "border-transparent focus:border-[#5C7A65]"}`}
                                            />
                                        </div>
                                        {errors.email && <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.email}</p>}
                                    </div>

                                    {/* Company */}
                                    <div>
                                        <div className="relative group">
                                            <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${errors.company ? "text-red-400" : focusedField === "company" ? "text-[#5C7A65]" : "text-gray-500"}`}>
                                                <Building2 className="w-5 h-5" />
                                            </div>
                                            <input
                                                type="text"
                                                name="company"
                                                value={formData.company}
                                                onChange={handleChange}
                                                onFocus={() => setFocusedField("company")}
                                                onBlur={() => setFocusedField(null)}
                                                placeholder="Company Name *"
                                                className={`w-full pl-12 pr-4 py-4 bg-[#FAFAFA] border-2 rounded-xl text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:bg-white transition-all duration-300 ${errors.company ? "border-red-300 focus:border-red-400" : "border-transparent focus:border-[#5C7A65]"}`}
                                            />
                                        </div>
                                        {errors.company && <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.company}</p>}
                                    </div>

                                    {/* Phone */}
                                    <div>
                                        <div className="relative group">
                                            <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${errors.phone ? "text-red-400" : focusedField === "phone" ? "text-[#5C7A65]" : "text-gray-500"}`}>
                                                <Phone className="w-5 h-5" />
                                            </div>
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                onFocus={() => setFocusedField("phone")}
                                                onBlur={() => setFocusedField(null)}
                                                placeholder="Phone Number"
                                                className={`w-full pl-12 pr-4 py-4 bg-[#FAFAFA] border-2 rounded-xl text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:bg-white transition-all duration-300 ${errors.phone ? "border-red-300 focus:border-red-400" : "border-transparent focus:border-[#5C7A65]"}`}
                                            />
                                        </div>
                                        {errors.phone && <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.phone}</p>}
                                    </div>
                                </div>

                                {/* Quantity */}
                                <div className="relative group">
                                    <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${focusedField === "quantity" ? "text-[#5C7A65]" : "text-gray-500"}`}>
                                        <Hash className="w-5 h-5" />
                                    </div>
                                    <select
                                        name="quantity"
                                        value={formData.quantity}
                                        onChange={handleChange}
                                        onFocus={() => setFocusedField("quantity")}
                                        onBlur={() => setFocusedField(null)}
                                        className="w-full pl-12 pr-4 py-4 bg-[#FAFAFA] border-2 border-transparent rounded-xl text-[#1A1A1A] focus:outline-none focus:border-[#5C7A65] focus:bg-white transition-all duration-300 appearance-none cursor-pointer"
                                    >
                                        <option value="">Estimated Quantity</option>
                                        <option value="10-50">10 - 50 units</option>
                                        <option value="50-100">50 - 100 units</option>
                                        <option value="100-500">100 - 500 units</option>
                                        <option value="500+">500+ units</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                </div>

                                {/* Message */}
                                <div>
                                    <div className="relative group">
                                        <div className={`absolute left-4 top-5 transition-colors duration-300 ${errors.message ? "text-red-400" : focusedField === "message" ? "text-[#5C7A65]" : "text-gray-500"}`}>
                                            <MessageSquare className="w-5 h-5" />
                                        </div>
                                        <textarea
                                            name="message"
                                            rows={4}
                                            value={formData.message}
                                            onChange={handleChange}
                                            onFocus={() => setFocusedField("message")}
                                            onBlur={() => setFocusedField(null)}
                                            placeholder="Tell us about your project... *"
                                            className={`w-full pl-12 pr-4 py-4 bg-[#FAFAFA] border-2 rounded-xl text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:bg-white transition-all duration-300 resize-none ${errors.message ? "border-red-300 focus:border-red-400" : "border-transparent focus:border-[#5C7A65]"}`}
                                        />
                                    </div>
                                    {errors.message && <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.message}</p>}
                                </div>

                                {/* Error message */}
                                {status === "error" && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="flex items-center gap-3 bg-red-50 text-red-600 px-5 py-4 rounded-xl"
                                    >
                                        <AlertCircle className="w-5 h-5 shrink-0" />
                                        <p className="text-sm">{statusMessage}</p>
                                    </motion.div>
                                )}

                                {/* Submit */}
                                <div className="flex flex-col items-center gap-4 pt-4">
                                    <button
                                        type="submit"
                                        disabled={status === "loading"}
                                        className="group relative bg-[#1A1A1A] text-white px-14 py-5 rounded-full font-bold uppercase tracking-widest text-sm hover:bg-[#5C7A65] transition-all duration-500 transform hover:-translate-y-1 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center gap-3"
                                    >
                                        {status === "loading" ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                Sending...
                                            </>
                                        ) : (
                                            <>
                                                Submit Request
                                                <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                            </>
                                        )}
                                    </button>
                                    <p className="text-gray-400 text-xs text-center">
                                        This site is protected by reCAPTCHA and the Google{" "}
                                        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-600">Privacy Policy</a> and{" "}
                                        <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer" className="underline hover:text-gray-600">Terms of Service</a> apply.
                                    </p>
                                </div>
                            </form>
                        )}
                    </motion.div>
                </div>
            </section>

        </div>
    );
}
