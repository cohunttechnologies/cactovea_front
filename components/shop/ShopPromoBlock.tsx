"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function ShopPromoBlock({ type }: { type: 'quote' | 'image' }) {
    if (type === 'quote') {
        return (
            <div className="h-full min-h-[400px] flex flex-col justify-center items-center bg-[#F4F1EA] p-8 text-center rounded-sm">
                <span className="text-[#5C7A65] text-4xl font-serif mb-4">"</span>
                <p className="text-2xl font-serif italic text-[#1A1A1A] max-w-md leading-relaxed mb-6">
                    Fashion should not cost the earth. We design for the future, respecting nature at every step.
                </p>
                <div className="w-12 h-0.5 bg-[#5C7A65]"></div>
                <span className="mt-4 text-xs font-bold uppercase tracking-widest text-gray-400">The Cactovea Promise</span>
            </div>
        );
    }

    return (
        <div className="relative h-full min-h-[400px] group overflow-hidden rounded-sm">
            <img
                src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80"
                alt="Editorial"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors"></div>
            <div className="absolute bottom-0 left-0 p-8 text-white">
                <span className="text-xs font-bold uppercase tracking-widest mb-2 block text-white/80">New Collection</span>
                <h3 className="text-3xl font-serif font-bold mb-4">Office Essentials</h3>
                <Link href="/collections/office" className="inline-flex items-center gap-2 border-b border-white pb-1 hover:text-gray-200 text-sm font-bold uppercase tracking-wider">
                    Explore Now <ArrowRight className="w-4 h-4" />
                </Link>
            </div>
        </div>
    );
}
