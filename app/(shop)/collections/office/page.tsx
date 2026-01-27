"use client";

import { useState } from "react";
import FilterSidebar from "@/components/shop/FilterSidebar";
import ProductCard from "@/components/shop/ProductCard";
import { ChevronDown, SlidersHorizontal, Briefcase } from "lucide-react";

// Shared Image Pool (Placeholder)
const imagePool = [
    "https://images.unsplash.com/photo-1590874102907-73548774ff09?auto=format&fit=crop&q=80", // Structured Bag
    "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&q=80", // Tote
    "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80", // Black Bag
    "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?auto=format&fit=crop&q=80", // Satchel
];

const officeProducts = Array.from({ length: 8 }).map((_, i) => {
    const basePrice = 5500 + (i * 600);
    const isDiscounted = i % 2 === 0;
    const originalPrice = isDiscounted ? basePrice + 1200 : null;
    const discountPercent = isDiscounted ? Math.round(((originalPrice! - basePrice) / originalPrice!) * 100) : null;

    return {
        id: `office-${i}`,
        name: i % 2 === 0 ? `Executive Tote Series ${i + 1}` : `Classic Briefcase ${i + 1}`,
        price: `₹${basePrice.toLocaleString()}`,
        originalPrice: originalPrice ? `₹${originalPrice.toLocaleString()}` : null,
        discountPercent: discountPercent ? `${discountPercent}% OFF` : null,
        rating: (4.5 + (i * 0.1) % 0.5).toFixed(1),
        images: [
            imagePool[(i) % imagePool.length],
            imagePool[(i + 1) % imagePool.length],
        ],
        tag: i === 0 ? "Bestseller" : i === 3 ? "New Arrival" : null
    };
});

export default function OfficeCollectionPage() {
    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

    return (
        <div className="bg-white min-h-screen pt-20 pb-20">
            {/* 1. Page Header */}
            <div className="container mx-auto px-4 md:px-8 mb-6">
                <div className="text-center max-w-2xl mx-auto">
                    <span className="text-[#5C7A65] font-bold tracking-[0.2em] text-[9px] uppercase mb-1 block">Work Essentials</span>
                    <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#1A1A1A] mb-2">The Office Edit</h1>
                    <p className="text-xs text-gray-500 max-w-lg mx-auto">
                        Professional, polished, and practical. Discover our range of laptop-friendly totes and structured satchels designed for the modern workspace.
                    </p>
                </div>
            </div>

            <div className="container mx-auto px-4 md:px-8">
                {/* 2. Controls Bar */}
                <div className="flex flex-col md:flex-row items-center justify-between mb-8 pb-4 border-b border-gray-100 gap-4">
                    <p className="text-sm font-medium text-gray-500">{officeProducts.length} Products Found</p>

                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <button
                            className="md:hidden flex items-center justify-center gap-2 w-full border border-gray-300 rounded-full px-4 py-2.5 text-sm font-bold uppercase"
                            onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
                        >
                            <SlidersHorizontal className="w-4 h-4" /> Filters
                        </button>

                        <div className="relative group w-full md:w-48">
                            <button className="flex items-center justify-between w-full text-sm font-bold text-[#1A1A1A] border-b border-gray-200 pb-2 hover:border-black transition-colors">
                                Sort by: Featured <ChevronDown className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row">
                    {/* 3. Sidebar */}
                    <div className="hidden md:block">
                        <FilterSidebar />
                    </div>

                    {/* Mobile Sidebar Overlay */}
                    {isMobileFilterOpen && (
                        <div className="md:hidden fixed inset-0 z-50 bg-white p-6 overflow-y-auto">
                            <div className="flex justify-between items-center mb-8">
                                <h2 className="text-2xl font-serif font-bold">Filters</h2>
                                <button onClick={() => setIsMobileFilterOpen(false)} className="text-sm underline">Close</button>
                            </div>
                            <FilterSidebar />
                            <button
                                onClick={() => setIsMobileFilterOpen(false)}
                                className="w-full bg-[#1A1A1A] text-white py-3 rounded-full font-bold uppercase tracking-wider mt-8"
                            >
                                Apply Filters
                            </button>
                        </div>
                    )}

                    {/* 4. Product Grid */}
                    <div className="flex-1">
                        {officeProducts.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                                {officeProducts.map((product) => (
                                    <ProductCard key={product.id} item={product} />
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <Briefcase className="w-12 h-12 text-gray-300 mb-4" />
                                <h3 className="text-lg font-serif font-medium text-gray-900">No products found</h3>
                                <p className="text-gray-500 text-sm mt-2">Try adjusting your filters.</p>
                            </div>
                        )}

                        {/* Pagination (Visual Only) */}
                        <div className="mt-16 flex justify-center gap-2">
                            <button className="w-10 h-10 flex items-center justify-center rounded-full bg-[#1A1A1A] text-white font-bold text-sm">1</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
