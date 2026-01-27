"use client";

import { useState } from "react";
import { ChevronDown, SlidersHorizontal, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const filters = {
    categories: ["All Bags", "Totes", "Shoulder", "Crossbody", "Mini", "Workwear"],
    colors: ["Black", "Brown", "Green", "Beige", "Red"],
    sort: ["Recommended", "Newest", "Price: Low to High", "Price: High to Low"]
};

export default function FilterBar() {
    const [activeCategory, setActiveCategory] = useState("All Bags");
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);

    const toggleDropdown = (name: string) => {
        setOpenDropdown(prev => prev === name ? null : name);
    };

    return (
        <div className="sticky top-[72px] z-40 w-full bg-white/95 backdrop-blur-sm border-b border-gray-100 transition-all duration-300">
            <div className="container mx-auto px-4 md:px-8">
                <div className="flex flex-col md:flex-row items-center justify-between py-4 gap-4">

                    {/* 1. Categories (Horizontal Scroll) */}
                    <div className="flex items-center gap-6 overflow-x-auto no-scrollbar w-full md:w-auto pb-2 md:pb-0">
                        {filters.categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`text-sm font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${activeCategory === cat ? "text-[#1A1A1A] border-b-2 border-[#1A1A1A] pb-1" : "text-gray-400 hover:text-gray-600 pb-1 border-b-2 border-transparent"
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* 2. Actions (Filter & Sort) */}
                    <div className="flex items-center gap-3 w-full md:w-auto justify-end">

                        {/* Sort Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => toggleDropdown('sort')}
                                className="flex items-center gap-2 text-sm font-medium hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors"
                            >
                                Sort by <ChevronDown className="w-4 h-4" />
                            </button>

                            <AnimatePresence>
                                {openDropdown === 'sort' && (
                                    <>
                                        <div className="fixed inset-0 z-10" onClick={() => setOpenDropdown(null)}></div>
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-100 rounded-lg shadow-xl z-20 py-2"
                                        >
                                            {filters.sort.map((opt) => (
                                                <button key={opt} className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 text-gray-700">
                                                    {opt}
                                                </button>
                                            ))}
                                        </motion.div>
                                    </>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Filter Button (Desktop) */}
                        <button className="flex items-center gap-2 bg-[#1A1A1A] text-white px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider hover:bg-black transition-colors">
                            <SlidersHorizontal className="w-4 h-4" /> Filter
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}
