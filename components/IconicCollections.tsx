"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const collections = [
    {
        id: 1,
        title: "The Classic Tote",
        image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=1200",
        link: "/collections/totes",
        colSpan: "md:col-span-1",
        rowSpan: "md:row-span-2"
    },
    {
        id: 2,
        title: "Micro Bags",
        image: "https://images.unsplash.com/photo-1591561954557-26941169b49e?q=80&w=800",
        link: "/collections/mini",
        colSpan: "md:col-span-1",
        rowSpan: "md:row-span-1"
    },
    {
        id: 3,
        title: "Crossbody Essentials",
        image: "https://images.unsplash.com/photo-1590874102907-73548774ff09?q=80&w=800",
        link: "/collections/crossbody",
        colSpan: "md:col-span-1",
        rowSpan: "md:row-span-1"
    },
    {
        id: 4,
        title: "Statement Pieces",
        image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1200",
        link: "/collections/statement",
        colSpan: "md:col-span-2",
        rowSpan: "md:row-span-1"
    }
];

export default function IconicCollections() {
    return (
        <section className="py-20 bg-[#FAFAFA] px-4 md:px-8">
            <div className="container mx-auto max-w-7xl">

                {/* Header */}
                <div className="flex flex-col items-center mb-16 text-center">
                    <h2 className="text-4xl md:text-5xl font-serif font-medium text-[#1A1A1A] mb-4">
                        ICONIC COLLECTIONS <span className="italic text-[#5C7A65]">for Woman</span>
                    </h2>
                    <p className="text-gray-500 max-w-xl text-lg">
                        Discover the styles that define our legacy. Sustainable luxury crafted for the modern muse.
                    </p>
                </div>

                {/* Masonry-Style Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-4 h-auto md:h-[600px]">

                    {/* 1. Large Portrait (Left) */}
                    <Link href="/collections/totes" className="group relative md:col-span-1 md:row-span-2 overflow-hidden rounded-sm">
                        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors z-10"></div>
                        <img
                            src="https://images.unsplash.com/photo-1664575602276-acd073f104c1?q=80&w=1200&auto=format&fit=crop"
                            alt="Model with Tote"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute bottom-8 left-8 z-20">
                            <h3 className="text-2xl font-serif text-white mb-2">The Daily Tote</h3>
                            <span className="inline-flex items-center gap-2 text-white/90 text-sm font-bold uppercase tracking-widest border-b border-white pb-1 group-hover:text-white transition-colors">
                                Shop Now <ArrowUpRight className="w-4 h-4" />
                            </span>
                        </div>
                    </Link>

                    {/* 2. Top Middle */}
                    <Link href="/collections/shoulder" className="group relative md:col-span-1 md:row-span-1 overflow-hidden rounded-sm">
                        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors z-10"></div>
                        <img
                            src="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=800&auto=format&fit=crop"
                            alt="Shoulder Bag"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute bottom-6 left-6 z-20">
                            <h3 className="text-xl font-serif text-white mb-1">Shoulder Bags</h3>
                            <span className="text-white/80 text-xs font-bold uppercase tracking-widest">Explore</span>
                        </div>
                    </Link>

                    {/* 3. Top Right */}
                    <Link href="/collections/mini" className="group relative md:col-span-1 md:row-span-1 overflow-hidden rounded-sm">
                        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors z-10"></div>
                        <img
                            src="https://images.unsplash.com/photo-1594223274512-ad4803739b7c?q=80&w=800&auto=format&fit=crop"
                            alt="Mini Bag"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute bottom-6 left-6 z-20">
                            <h3 className="text-xl font-serif text-white mb-1">Mini Series</h3>
                            <span className="text-white/80 text-xs font-bold uppercase tracking-widest">Explore</span>
                        </div>
                    </Link>

                    {/* 4. Bottom Wide (Spans 2 cols) */}
                    <Link href="/collections/work" className="group relative md:col-span-2 md:row-span-1 overflow-hidden rounded-sm">
                        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors z-10"></div>
                        <img
                            src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=1200&auto=format&fit=crop"
                            alt="Workwear"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute bottom-8 left-8 z-20">
                            <h3 className="text-2xl font-serif text-white mb-2">Workwear Essentials</h3>
                            <span className="inline-flex items-center gap-2 text-white/90 text-sm font-bold uppercase tracking-widest border-b border-white pb-1 group-hover:text-white transition-colors">
                                Shop Collection <ArrowUpRight className="w-4 h-4" />
                            </span>
                        </div>
                    </Link>

                </div>
            </div>
        </section>
    );
}
