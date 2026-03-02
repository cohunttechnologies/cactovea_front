"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { FilterOptions, ActiveFilters } from "@/types/product";

type FilterSidebarProps = {
    filterOptions: FilterOptions;
    activeFilters: ActiveFilters;
    onToggleFilter: (type: "categories" | "colors" | "materials", value: string) => void;
    onPriceChange: (min?: number, max?: number) => void;
    onClearAll: () => void;
    hideHeader?: boolean;
};

const priceRanges = [
    { label: "Under ₹3,000", min: 0, max: 3000 },
    { label: "₹3,000 - ₹5,000", min: 3000, max: 5000 },
    { label: "₹5,000 - ₹8,000", min: 5000, max: 8000 },
    { label: "Above ₹8,000", min: 8000, max: undefined },
];

export default function FilterSidebar({ filterOptions, activeFilters, onToggleFilter, onPriceChange, onClearAll, hideHeader = false }: FilterSidebarProps) {
    const [openSections, setOpenSections] = useState<Record<string, boolean>>({
        category: true,
        color: false,
        material: false,
        price: false,
    });

    const toggleSection = (id: string) => {
        setOpenSections(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const hasActiveFilters = activeFilters.categories.length > 0 ||
        activeFilters.colors.length > 0 ||
        activeFilters.materials.length > 0 ||
        activeFilters.minPrice !== undefined ||
        activeFilters.maxPrice !== undefined;

    const isPriceActive = (min: number, max?: number) => {
        return activeFilters.minPrice === min && activeFilters.maxPrice === max;
    };

    return (
        <aside className="w-full md:w-64 shrink-0 pr-0 md:pr-8 mb-8 md:mb-0">
            <div>
                {/* Sticky header — hidden on mobile bottom sheet (has its own header) */}
                {!hideHeader && (
                    <div className="sticky top-0 z-10 bg-white flex items-center justify-between pt-1 pb-4 mb-6 border-b border-gray-100">
                        <h3 className="font-serif text-xl font-bold text-[#1A1A1A]">Filters</h3>
                        {hasActiveFilters && (
                            <button
                                onClick={onClearAll}
                                className="text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-[#5C7A65] transition-colors"
                            >
                                Clear All
                            </button>
                        )}
                    </div>
                )}

                <div className="flex flex-col gap-6">
                    {/* Category Filter */}
                    {filterOptions.categories.length > 0 && (
                        <div className="border-b border-gray-100 pb-6">
                            <button
                                onClick={() => toggleSection("category")}
                                className="flex items-center justify-between w-full mb-4 group"
                            >
                                <span className="text-sm font-bold uppercase tracking-wider text-[#1A1A1A] group-hover:text-[#5C7A65] transition-colors">Category</span>
                                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${openSections.category ? 'rotate-180' : ''}`} />
                            </button>
                            <AnimatePresence>
                                {openSections.category && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                        <div className="flex flex-col gap-3">
                                            {filterOptions.categories.map((cat) => (
                                                <label key={cat.id} className="flex items-center gap-3 cursor-pointer group" onClick={() => onToggleFilter("categories", cat.slug!)}>
                                                    <div className="relative w-4 h-4 border border-gray-300 rounded-sm flex items-center justify-center group-hover:border-[#5C7A65] transition-colors">
                                                        {activeFilters.categories.includes(cat.slug!) && (
                                                            <div className="w-2.5 h-2.5 bg-[#5C7A65] rounded-[1px]" />
                                                        )}
                                                    </div>
                                                    <span className="text-sm text-gray-600 group-hover:text-[#1A1A1A] transition-colors">
                                                        {cat.name} <span className="text-gray-400">({cat.count})</span>
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )}

                    {/* Color Filter */}
                    {filterOptions.colors.length > 0 && (
                        <div className="border-b border-gray-100 pb-6">
                            <button
                                onClick={() => toggleSection("color")}
                                className="flex items-center justify-between w-full mb-4 group"
                            >
                                <span className="text-sm font-bold uppercase tracking-wider text-[#1A1A1A] group-hover:text-[#5C7A65] transition-colors">Color</span>
                                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${openSections.color ? 'rotate-180' : ''}`} />
                            </button>
                            <AnimatePresence>
                                {openSections.color && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                        <div className="flex flex-col gap-3">
                                            {filterOptions.colors.map((color) => (
                                                <label key={color.id} className="flex items-center gap-3 cursor-pointer group" onClick={() => onToggleFilter("colors", color.name)}>
                                                    <div className="relative w-4 h-4 border border-gray-300 rounded-sm flex items-center justify-center group-hover:border-[#5C7A65] transition-colors">
                                                        {activeFilters.colors.includes(color.name) && (
                                                            <div className="w-2.5 h-2.5 bg-[#5C7A65] rounded-[1px]" />
                                                        )}
                                                    </div>
                                                    {color.colorCode && (
                                                        <span
                                                            className="w-4 h-4 rounded-full border border-gray-200"
                                                            style={{ backgroundColor: color.colorCode }}
                                                        />
                                                    )}
                                                    <span className="text-sm text-gray-600 group-hover:text-[#1A1A1A] transition-colors">
                                                        {color.name} <span className="text-gray-400">({color.count})</span>
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )}

                    {/* Material Filter */}
                    {filterOptions.materials.length > 0 && (
                        <div className="border-b border-gray-100 pb-6">
                            <button
                                onClick={() => toggleSection("material")}
                                className="flex items-center justify-between w-full mb-4 group"
                            >
                                <span className="text-sm font-bold uppercase tracking-wider text-[#1A1A1A] group-hover:text-[#5C7A65] transition-colors">Material</span>
                                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${openSections.material ? 'rotate-180' : ''}`} />
                            </button>
                            <AnimatePresence>
                                {openSections.material && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                        <div className="flex flex-col gap-3">
                                            {filterOptions.materials.map((mat) => (
                                                <label key={mat.id} className="flex items-center gap-3 cursor-pointer group" onClick={() => onToggleFilter("materials", mat.id)}>
                                                    <div className="relative w-4 h-4 border border-gray-300 rounded-sm flex items-center justify-center group-hover:border-[#5C7A65] transition-colors">
                                                        {activeFilters.materials.includes(mat.id) && (
                                                            <div className="w-2.5 h-2.5 bg-[#5C7A65] rounded-[1px]" />
                                                        )}
                                                    </div>
                                                    <span className="text-sm text-gray-600 group-hover:text-[#1A1A1A] transition-colors">
                                                        {mat.name} <span className="text-gray-400">({mat.count})</span>
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )}

                    {/* Price Filter */}
                    <div className="pb-6 last:border-0">
                        <button
                            onClick={() => toggleSection("price")}
                            className="flex items-center justify-between w-full mb-4 group"
                        >
                            <span className="text-sm font-bold uppercase tracking-wider text-[#1A1A1A] group-hover:text-[#5C7A65] transition-colors">Price</span>
                            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${openSections.price ? 'rotate-180' : ''}`} />
                        </button>
                        <AnimatePresence>
                            {openSections.price && (
                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                    <div className="flex flex-col gap-3">
                                        {priceRanges.map((range) => (
                                            <label
                                                key={range.label}
                                                className="flex items-center gap-3 cursor-pointer group"
                                                onClick={() => {
                                                    if (isPriceActive(range.min, range.max)) {
                                                        onPriceChange(undefined, undefined);
                                                    } else {
                                                        onPriceChange(range.min, range.max);
                                                    }
                                                }}
                                            >
                                                <div className="relative w-4 h-4 border border-gray-300 rounded-sm flex items-center justify-center group-hover:border-[#5C7A65] transition-colors">
                                                    {isPriceActive(range.min, range.max) && (
                                                        <div className="w-2.5 h-2.5 bg-[#5C7A65] rounded-[1px]" />
                                                    )}
                                                </div>
                                                <span className="text-sm text-gray-600 group-hover:text-[#1A1A1A] transition-colors">{range.label}</span>
                                            </label>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </aside>
    );
}
