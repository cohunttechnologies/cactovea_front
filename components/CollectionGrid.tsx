"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

const collections = [
    {
        title: "Office Collection",
        subtitle: "Professional & Sleek",
        count: 12,
        desc: "Elevate your 9-to-5 with our premium laptop bags and organizers.",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80",
        className: "md:col-span-1 md:row-span-2", // Tall Card (Left)
        type: "large",
        link: "/collections/office"
    },
    {
        title: "Weekend Totes",
        subtitle: "Effortless Style",
        count: 8,
        image: "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&q=80",
        className: "md:col-span-1",
        type: "small",
        link: "/collections/totes"
    },
    {
        title: "Evening Luxe",
        subtitle: "Statement Pieces",
        count: 5,
        image: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&q=80",
        className: "md:col-span-1",
        type: "small",
        link: "/collections/evening"
    },
    {
        title: "Travel Gear",
        subtitle: "Journey Ready",
        count: 15,
        image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80",
        className: "md:col-span-1",
        type: "small",
        link: "/collections/travel"
    },
    {
        title: "Accessories",
        subtitle: "Small Goods",
        count: 24,
        image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80",
        className: "md:col-span-1",
        type: "small",
        link: "/collections/accessories"
    },
];

export default function CollectionGrid() {
    return (
        <section className="py-20 bg-[#FAFAFA] px-4 md:px-8">

            {/* 1. HEADER SECTION */}
            <div className="text-center max-w-3xl mx-auto mb-16">
                <h2 className="text-4xl md:text-5xl font-serif font-bold text-[#1A1A1A] mb-4">Explore Our Collections</h2>
                <p className="text-gray-500 mb-8 leading-relaxed">
                    Browse our wide range of vegan leather categories, carefully designed to bring comfort, style, and sustainability to your lifestyle.
                </p>
                <Link href="/collections/all" className="inline-flex px-8 py-3 bg-[#1A1A1A] text-white rounded-full text-sm font-bold tracking-wide hover:scale-105 transition-transform">
                    All Categories
                </Link>
            </div>

            {/* 2. BENTO GRID */}
            <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
                {collections.map((item, idx) => (
                    <Link
                        key={idx}
                        href={item.link}
                        className={`group bg-white rounded-[2rem] p-8 relative overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1 ${item.className}`}
                    >
                        {/* Content Top */}
                        <div className="relative z-10 flex flex-col h-full">
                            <div className="flex items-start justify-between mb-2">
                                <div>
                                    <h3 className="text-2xl font-serif font-bold text-[#1A1A1A] group-hover:text-[#5C7A65] transition-colors">
                                        {item.title}
                                    </h3>
                                    <p className="text-sm font-serif italic text-gray-400">{item.subtitle}</p>
                                </div>
                                <span className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold text-white ${idx === 0 ? 'bg-[#E57A44]' : 'bg-[#1A1A1A]'}`}>
                                    {item.count}
                                </span>
                            </div>

                            {/* Description for Large Card */}
                            {item.type === 'large' && (
                                <p className="text-gray-500 mt-4 max-w-xs">{item.desc}</p>
                            )}

                            {/* Image Area - Pushed to bottom */}
                            <div className={`mt-auto w-full flex justify-center items-end ${item.type === 'large' ? 'pt-10' : 'pt-4'}`}>
                                <img
                                    src={item.image}
                                    alt={item.title}
                                    className={`object-contain transition-transform duration-700 group-hover:scale-110 ${item.type === 'large' ? 'h-64' : 'h-40'}`}
                                />
                            </div>
                        </div>

                        {/* Hover Gradient Overlay */}
                        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </Link>
                ))}
            </div>

        </section>
    );
}
