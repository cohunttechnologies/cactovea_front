"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Clock, Calendar } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";

const STORIES = [
    {
        id: 1,
        type: "featured",
        title: "The Future of Vegan Leather: Beyond the Cactus",
        category: "Innovation",
        date: "Oct 12, 2024",
        readTime: "5 min read",
        image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&q=80",
        excerpt: "Exploring how biotechnology is reshaping the luxury fashion landscape, one prickly pear at a time."
    },
    {
        id: 2,
        type: "split",
        title: "Craftsmanship in the Age of Speed",
        category: "Atelier",
        date: "Oct 08, 2024",
        readTime: "4 min read",
        image: "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&q=80",
        excerpt: "Why slow fashion is not just a trend, but a necessity for the preservation of true luxury."
    },
    {
        id: 3,
        type: "quote",
        content: "Luxury must be comfortable, otherwise it is not luxury. It must also be conscious.",
        author: "Coco Chanel (Adapted)"
    },
    {
        id: 4,
        type: "vertical",
        title: "Minimalism: A Life De-cluttered",
        category: "Lifestyle",
        date: "Sep 28, 2024",
        readTime: "3 min read",
        image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80",
        excerpt: "How refining your workspace can refine your mind."
    },
    {
        id: 5,
        type: "vertical",
        title: "Autumn Tones: The Palette of the Desert",
        category: "Style Edit",
        date: "Sep 15, 2024",
        readTime: "2 min read",
        image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80",
        excerpt: "Incorporating earthy hues into your daily carry."
    }
];

export default function JournalPage() {
    const containerRef = useRef(null);

    return (
        <div className="bg-[#F8F8F6] min-h-screen pb-20" ref={containerRef}>

            {/* 1. MASTHEAD */}
            <header className="pt-32 pb-12 px-6 flex flex-col items-center justify-center text-[#1A1A1A] border-b border-[#1A1A1A]/5">
                <span className="font-serif italic text-lg text-gray-400 mb-2">The Cactovea</span>
                <h1 className="text-6xl md:text-9xl font-serif font-bold tracking-tighter uppercase mb-6">Journal</h1>
                <div className="flex items-center gap-6 text-xs font-bold tracking-widest uppercase opacity-60">
                    <span>Edition 01</span>
                    <span className="w-1 h-1 bg-black rounded-full"></span>
                    <span>2024</span>
                    <span className="w-1 h-1 bg-black rounded-full"></span>
                    <span>Curated by Design Team</span>
                </div>
            </header>

            {/* 2. CONTENT STREAM */}
            <div className="container mx-auto px-4 max-w-6xl mt-20">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-y-24 gap-x-8">

                    {STORIES.map((story, index) => {
                        if (story.type === "featured") {
                            return (
                                <div key={story.id} className="md:col-span-12 relative group cursor-pointer">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                                        <div className="order-2 md:order-1 overflow-hidden rounded-sm">
                                            <motion.img
                                                whileHover={{ scale: 1.05 }}
                                                transition={{ duration: 0.6 }}
                                                src={story.image}
                                                alt={story.title}
                                                className="w-full h-[60vh] object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                                            />
                                        </div>
                                        <div className="order-1 md:order-2 flex flex-col justify-center pl-0 md:pl-10">
                                            <span className="text-[#5C7A65] font-bold text-xs uppercase tracking-widest mb-4">{story.category}</span>
                                            <h2 className="text-4xl md:text-6xl font-serif font-medium leading-tight mb-6 group-hover:underline decoration-1 underline-offset-8 decoration-[#5C7A65]">{story.title}</h2>
                                            <p className="text-gray-500 text-lg mb-8 leading-relaxed max-w-sm">{story.excerpt}</p>
                                            <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-wider text-gray-400">
                                                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {story.date}</span>
                                                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {story.readTime}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        if (story.type === "split") {
                            return (
                                <div key={story.id} className="md:col-span-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-start relative group cursor-pointer mb-12">
                                    <div className="md:col-span-4 md:col-start-2 pt-12 z-10">
                                        <div className="sticky top-32">
                                            <span className="text-[#5C7A65] font-bold text-xs uppercase tracking-widest mb-4 block">{story.category}</span>
                                            <h2 className="text-4xl font-serif font-medium leading-tight mb-6">{story.title}</h2>
                                            <p className="text-gray-500 mb-6">{story.excerpt}</p>
                                            <span className="inline-flex items-center gap-2 text-sm font-bold border-b border-black pb-1 group-hover:text-[#5C7A65] group-hover:border-[#5C7A65] transition-colors">Read Story <ArrowUpRight className="w-4 h-4" /></span>
                                        </div>
                                    </div>
                                    <div className="md:col-span-6 md:col-start-7">
                                        <motion.div
                                            whileHover={{ y: -10 }}
                                            transition={{ duration: 0.5 }}
                                            className="h-[70vh] w-full overflow-hidden"
                                        >
                                            <img src={story.image} alt={story.title} className="w-full h-full object-cover" />
                                        </motion.div>
                                    </div>
                                </div>
                            );
                        }

                        if (story.type === "quote") {
                            return (
                                <div key={story.id} className="md:col-span-8 md:col-start-3 py-20 text-center">
                                    <hr className="w-12 mx-auto border-black/20 mb-10" />
                                    <blockquote className="text-3xl md:text-5xl font-serif italic leading-tight text-[#1A1A1A] mb-8">
                                        "{story.content}"
                                    </blockquote>
                                    <cite className="text-sm font-bold uppercase tracking-widest not-italic text-gray-400">— {story.author}</cite>
                                    <hr className="w-12 mx-auto border-black/20 mt-10" />
                                </div>
                            );
                        }

                        // Vertical (Default)
                        return (
                            <div key={story.id} className="md:col-span-6 md:even:mt-24 group cursor-pointer">
                                <div className="overflow-hidden mb-6 relative">
                                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 text-[10px] font-bold uppercase tracking-wider z-10">
                                        {story.category}
                                    </div>
                                    <motion.img
                                        whileHover={{ scale: 1.1 }}
                                        transition={{ duration: 0.7 }}
                                        src={story.image}
                                        alt={story.title}
                                        className="w-full h-[500px] object-cover"
                                    />
                                </div>
                                <div className="pr-12">
                                    <div className="flex items-center justify-between border-t border-black/10 pt-4 mb-3">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{story.date}</span>
                                        <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0 duration-300" />
                                    </div>
                                    <h3 className="text-2xl font-serif font-medium mb-3 group-hover:text-[#5C7A65] transition-colors">{story.title}</h3>
                                    <p className="text-gray-500 text-sm leading-relaxed">{story.excerpt}</p>
                                </div>
                            </div>
                        );
                    })}

                </div>
            </div>

            {/* Newsletter */}
            <section className="mt-32 border-t border-black/5 py-24 bg-white">
                <div className="container mx-auto px-4 text-center max-w-2xl">
                    <h3 className="text-4xl font-serif mb-4">Subscribe to the Journal</h3>
                    <p className="text-gray-500 mb-8">Join our mailing list for weekly edits on sustainable design and slow living.</p>
                    <div className="flex gap-4">
                        <input type="email" placeholder="Email Address" className="flex-1 bg-[#F8F8F6] px-6 py-4 rounded-none focus:outline-none" />
                        <button className="bg-[#1A1A1A] text-white px-8 py-4 font-bold uppercase tracking-wider hover:bg-[#5C7A65] transition-colors">Subscribe</button>
                    </div>
                </div>
            </section>
        </div>
    );
}
