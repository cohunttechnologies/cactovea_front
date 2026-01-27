"use client";

import { useState } from "react";
import FilterSidebar from "@/components/shop/FilterSidebar";
import ProductCard from "@/components/shop/ProductCard";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

import { getAllProducts } from "@/lib/products";

const products = getAllProducts();

export default function ShopAllPage() {
    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

    return (
        <div className="bg-white min-h-screen pt-20 pb-20"> {/* Further reduced top padding */}

            {/* 1. Page Header */}
            <div className="container mx-auto px-4 md:px-8 mb-6">
                <div className="text-center max-w-2xl mx-auto">
                    <span className="text-[#5C7A65] font-bold tracking-[0.2em] text-[9px] uppercase mb-1 block">Full Collection</span>
                    <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#1A1A1A] mb-2">Shop All Categories</h1>
                    <p className="text-xs text-gray-500 max-w-lg mx-auto">Explore our complete range of sustainable, vegan leather bags designed for the modern conscious consumer.</p>
                </div>
            </div>

            <div className="container mx-auto px-4 md:px-8">

                {/* 2. Controls Bar (Sort & Mobile Filter Toggle) */}
                <div className="flex flex-col md:flex-row items-center justify-between mb-8 pb-4 border-b border-gray-100 gap-4">
                    <p className="text-sm font-medium text-gray-500">{products.length} Products Found</p>

                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <button
                            className="md:hidden flex items-center justify-center gap-2 w-full border border-gray-300 rounded-full px-4 py-2.5 text-sm font-bold uppercase"
                            onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
                        >
                            <SlidersHorizontal className="w-4 h-4" /> Filters
                        </button>

                        <div className="relative group w-full md:w-48">
                            <button className="flex items-center justify-between w-full text-sm font-bold text-[#1A1A1A] border-b border-gray-200 pb-2 hover:border-black transition-colors">
                                Sort by: Recommended <ChevronDown className="w-4 h-4" />
                            </button>
                            {/* Dropdown would go here */}
                        </div>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row">

                    {/* 3. Sidebar (Desktop) */}
                    <div className="hidden md:block">
                        <FilterSidebar />
                    </div>

                    {/* Mobile Sidebar Overlay (Simple Implementation) */}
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
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                            {products.map((product) => (
                                <ProductCard key={product.id} item={product} />
                            ))}
                        </div>

                        {/* Pagination (Visual Only) */}
                        <div className="mt-16 flex justify-center gap-2">
                            <button className="w-10 h-10 flex items-center justify-center rounded-full bg-[#1A1A1A] text-white font-bold text-sm">1</button>
                            <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 font-medium text-sm transition-colors">2</button>
                            <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 font-medium text-sm transition-colors">3</button>
                            <span className="flex items-end font-serif px-2">...</span>
                            <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 font-medium text-sm transition-colors">Next</button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
