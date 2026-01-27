"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Stamp, Package, CheckCircle2, MoveRight } from "lucide-react";
import { useRef } from "react";

export default function CorporatePage() {
    const targetRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: targetRef,
    });

    return (
        <div className="bg-[#F4F4F4] min-h-screen">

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
                        <div key={i} className="min-w-[300px] md:min-w-[400px] snap-center group cursor-pointer">
                            <div className="h-[400px] md:h-[500px] overflow-hidden mb-6 relative">
                                <img src={item.img} alt={item.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100" />
                            </div>
                            <h3 className="text-2xl font-serif">{item.name}</h3>
                            <p className="text-gray-400 text-sm mt-1 uppercase tracking-wider">{item.price}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 5. MINIMALIST INQUIRY */}
            <section id="inquire" className="py-24 bg-white relative">
                <div className="container mx-auto px-4 max-w-3xl">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl lg:text-5xl font-serif text-[#1A1A1A] mb-6">Let's Create Something <br /> Exceptional.</h2>
                        <p className="text-gray-500 text-lg">Send us a brief, and we'll handle the rest.</p>
                    </div>

                    <form className="space-y-12">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                            <div className="group">
                                <input type="text" placeholder="Your Name" className="w-full border-b border-gray-300 py-4 text-xl focus:outline-none focus:border-[#1A1A1A] transition-colors placeholder:text-gray-300" />
                            </div>
                            <div className="group">
                                <input type="email" placeholder="Work Email" className="w-full border-b border-gray-300 py-4 text-xl focus:outline-none focus:border-[#1A1A1A] transition-colors placeholder:text-gray-300" />
                            </div>
                        </div>
                        <div className="group">
                            <input type="text" placeholder="Company Name" className="w-full border-b border-gray-300 py-4 text-xl focus:outline-none focus:border-[#1A1A1A] transition-colors placeholder:text-gray-300" />
                        </div>
                        <div className="group">
                            <textarea rows={1} placeholder="Tell us about your project..." className="w-full border-b border-gray-300 py-4 text-xl focus:outline-none focus:border-[#1A1A1A] transition-colors placeholder:text-gray-300 resize-none"></textarea>
                        </div>

                        <div className="flex justify-center pt-8">
                            <button className="bg-[#1A1A1A] text-white px-12 py-5 rounded-full font-bold uppercase tracking-widest hover:bg-[#5C7A65] transition-all transform hover:-translate-y-1 shadow-lg">
                                Submit Request
                            </button>
                        </div>
                    </form>
                </div>
            </section>

        </div>
    );
}
