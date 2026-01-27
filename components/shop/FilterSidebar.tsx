"use client";

import { useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const filters = [
    {
        id: "category",
        name: "Category",
        options: ["All Bags", "Totes", "Shoulder Bags", "Crossbody", "Mini Bags", "Workwear", "Accessories"]
    },
    {
        id: "color",
        name: "Color",
        options: ["Black", "Brown", "Green", "Beige", "Red", "White"]
    },
    {
        id: "price",
        name: "Price",
        options: ["Under ₹3000", "₹3000 - ₹5000", "₹5000 - ₹8000", "Above ₹8000"]
    }
];

export default function FilterSidebar() {
    const [openSections, setOpenSections] = useState<Record<string, boolean>>({
        category: true,
        color: true,
        price: true
    });

    const toggleSection = (id: string) => {
        setOpenSections(prev => ({ ...prev, [id]: !prev[id] }));
    };

    return (
        <aside className="w-full md:w-64 flex-shrink-0 pr-0 md:pr-8 mb-8 md:mb-0">
            <div className="sticky top-24">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                    <h3 className="font-serif text-xl font-bold text-[#1A1A1A]">Filters</h3>
                    <button className="text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-[#5C7A65]">Clear All</button>
                </div>

                <div className="flex flex-col gap-6">
                    {filters.map((section) => (
                        <div key={section.id} className="border-b border-gray-100 pb-6 last:border-0">
                            <button
                                onClick={() => toggleSection(section.id)}
                                className="flex items-center justify-between w-full mb-4 group"
                            >
                                <span className="text-sm font-bold uppercase tracking-wider text-[#1A1A1A] group-hover:text-[#5C7A65] transition-colors">{section.name}</span>
                                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${openSections[section.id] ? 'rotate-180' : ''}`} />
                            </button>

                            <AnimatePresence>
                                {openSections[section.id] && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="flex flex-col gap-3">
                                            {section.options.map((option, idx) => (
                                                <label key={idx} className="flex items-center gap-3 cursor-pointer group">
                                                    <div className="relative w-4 h-4 border border-gray-300 rounded-sm flex items-center justify-center group-hover:border-[#5C7A65] transition-colors">
                                                        {/* Simulated Checkbox State (No Logic yet) */}
                                                        {idx === 0 && section.id === 'category' && <div className="w-2.5 h-2.5 bg-[#5C7A65] rounded-[1px]"></div>}
                                                    </div>
                                                    <span className="text-sm text-gray-600 group-hover:text-[#1A1A1A] transition-colors">{option}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ))}
                </div>
            </div>
        </aside>
    );
}
