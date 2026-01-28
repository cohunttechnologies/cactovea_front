"use client";

import { useState, useEffect, useRef } from "react";
import FilterSidebar from "@/components/shop/FilterSidebar";
import ProductCard from "@/components/shop/ProductCard";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

import { getAllProducts } from "@/lib/products";

const products = getAllProducts();

export default function ShopAllPage() {
    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
    const sidebarRef = useRef<HTMLDivElement>(null);
    const [stickyTop, setStickyTop] = useState('90px');

    useEffect(() => {
        const handleResize = () => {
            if (sidebarRef.current) {
                const sidebarHeight = sidebarRef.current.offsetHeight;
                const windowHeight = window.innerHeight;

                // If sidebar is taller than viewport, calculate negative top offset
                // This makes it stick to the bottom of the viewport
                if (sidebarHeight > windowHeight - 100) {
                    const offset = windowHeight - sidebarHeight - 40; // 40px buffer from bottom
                    setStickyTop(`${offset}px`);
                } else {
                    setStickyTop('90px'); // Standard top sticky
                }
            }
        };

        handleResize();

        const observer = new ResizeObserver(handleResize);
        if (sidebarRef.current) observer.observe(sidebarRef.current);
        window.addEventListener('resize', handleResize);

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', handleResize);
        }
    }, [isMobileFilterOpen]);


    return (
        <div className="bg-white min-h-screen pt-4 md:pt-8 pb-4">
            <div className="container mx-auto px-4 md:px-8">

                {/* Combined Header & Controls Bar */}
                <div className="flex flex-col md:flex-row items-end md:items-center justify-between mb-8 pb-4 border-b border-gray-100 gap-4 mt-4 md:mt-8">

                    {/* Left: Title & Count */}
                    <div className="flex items-baseline gap-2 w-full md:w-auto">
                        <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#1A1A1A]">Shop All Categories</h1>
                        <span className="text-sm font-medium text-gray-500">* {products.length} Products Found</span>
                    </div>

                    {/* Right: Controls */}
                    <div className="flex items-center gap-4 w-full md:w-auto justify-end">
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

                <div className="flex flex-col md:flex-row items-start gap-8">

                    {/* 3. Sidebar (Desktop) */}
                    {/* 3. Sidebar (Desktop) */}
                    <div
                        ref={sidebarRef}
                        className="hidden md:block sticky w-64 flex-shrink-0 transition-all duration-300 ease-out"
                        style={{ top: stickyTop }}
                    >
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
                        <div className="mt-8 flex justify-center gap-2">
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
