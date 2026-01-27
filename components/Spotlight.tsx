"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Spotlight() {
    return (
        <section className="py-24 bg-neutral-900 text-white overflow-hidden">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">

                    {/* Image Side */}
                    <div className="relative order-2 md:order-1">
                        <div className="aspect-[4/5] md:aspect-square overflow-hidden rounded-lg">
                            <img
                                src="https://images.unsplash.com/photo-1550525811-e5869dd03032?auto=format&fit=crop&q=80"
                                alt="Cactovea Handbag detailed shot"
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                            />
                        </div>
                        {/* Floating Caption */}
                        <div className="absolute -bottom-6 -right-6 md:right-10 bg-white text-neutral-900 p-6 rounded-lg shadow-xl max-w-xs hidden md:block">
                            <p className="font-serif italic text-lg leading-relaxed">"The texture is indistinguishable from premium leather, yet it breathes with the desert."</p>
                            <p className="text-xs font-bold mt-4 tracking-widest uppercase text-muted-foreground">— VOGUE INDIA</p>
                        </div>
                    </div>

                    {/* Text Side */}
                    <div className="order-1 md:order-2 space-y-8">
                        <span className="text-primary font-bold tracking-widest text-xs uppercase">Spotlight Collection</span>
                        <h2 className="text-4xl md:text-6xl font-serif font-bold leading-tight">
                            The <span className="text-primary font-light italic">Desert</span> Edit
                        </h2>
                        <p className="text-lg text-white/80 leading-relaxed max-w-lg">
                            Inspired by the hues of the Rajasthani desert. Our latest collection features earthy tones, resilient textures, and sophisticated silhouettes designed for the modern nomad.
                        </p>

                        <ul className="space-y-4 text-sm tracking-wide text-white/70">
                            <li className="flex items-center gap-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                                Water Resistant & Durable
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                                Up to 10 Years Lifespan
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                                Chemical-Free Processing
                            </li>
                        </ul>

                        <div className="pt-4">
                            <Link
                                href="/collections/desert-edit"
                                className="inline-flex items-center gap-3 bg-white text-neutral-900 px-8 py-4 rounded-full font-bold transition-all hover:bg-primary hover:text-white"
                            >
                                Explore Collection <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}
