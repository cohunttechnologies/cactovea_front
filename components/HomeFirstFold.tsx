"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Star, ArrowUpRight, Award, Leaf, ShieldCheck, ChevronRight, ChevronLeft } from "lucide-react";

type HeroProduct = {
    id: string;
    name: string;
    price: string;
    tag: string;
    image: string;
};

type HomeFirstFoldProps = {
    featuredProducts?: HeroProduct[];
};

export default function HomeFirstFold({ featuredProducts }: HomeFirstFoldProps) {
    const featuredWithImages = featuredProducts?.filter((item) => item.image) || [];
    const heroProducts = featuredWithImages;
    const hasSlider = heroProducts.length > 0;
    const hasMultipleSlides = heroProducts.length > 1;
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    // Auto-play Slider
    useEffect(() => {
        if (isPaused || !hasSlider) return;
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % heroProducts.length);
        }, 5000); // 5 seconds interval
        return () => clearInterval(timer);
    }, [isPaused, hasSlider, heroProducts.length]);

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % heroProducts.length);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + heroProducts.length) % heroProducts.length);
    };

    const [touchStart, setTouchStart] = useState<number | null>(null);
    const [touchEnd, setTouchEnd] = useState<number | null>(null);

    // Min swipe distance
    const minSwipeDistance = 50;

    const onTouchStart = (e: React.TouchEvent) => {
        setIsPaused(true); // Pause on touch hold
        setTouchEnd(null); // Reset
        setTouchStart(e.targetTouches[0].clientX);
    };

    const onTouchMove = (e: React.TouchEvent) => {
        setTouchEnd(e.targetTouches[0].clientX);
    };

    const onTouchEnd = () => {
        setIsPaused(false); // Resume on touch release
        if (!touchStart || !touchEnd) return;
        const distance = touchStart - touchEnd;
        const isLeftSwipe = distance > minSwipeDistance;
        const isRightSwipe = distance < -minSwipeDistance;
        if (isLeftSwipe) {
            nextSlide();
        }
        if (isRightSwipe) {
            prevSlide();
        }
    };

    return (
        <section className="h-auto w-full bg-[#FAFAFA] pt-10 pb-2 md:pb-8 px-4 md:px-8 overflow-x-hidden">

            {/* 1. HERO HEADER */}
            <div className="container mx-auto max-w-6xl">
                <div className="flex flex-col md:flex-row items-center justify-between relative mb-12">

                    {/* Left Text */}
                    <div className="md:w-1/2 z-10 text-center md:text-left">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-gray-200 rounded-full text-xs font-bold uppercase tracking-wider text-gray-500 mb-6"
                        >
                            <span className="w-2 h-2 rounded-full bg-green-600"></span> New Collection 2026
                        </motion.div>
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-5xl md:text-7xl font-serif font-medium text-[#1A1A1A] leading-[1.1] mb-6"
                        >
                            Grown in the Sun. <br /> <span className="italic text-[#7C9082]">Crafted for You.</span>
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-gray-500 text-lg mb-8 max-w-md mx-auto md:mx-0 leading-relaxed"
                        >
                            Our journey begins with organic cactus leaves, sun-dried and transformed into buttery-soft vegan leather. No chemicals, no cruelty—just pure, sustainable luxury delivered to your doorstep.
                        </motion.p>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="flex flex-col md:flex-row items-center gap-6"
                        >
                            <Link href="/collections/all" className="px-8 py-4 bg-[#1A1A1A] text-white rounded-full font-medium hover:bg-gray-800 transition-all flex items-center gap-2 shadow-lg hover:shadow-xl">
                                Start Shopping <ArrowRight className="w-4 h-4" />
                            </Link>

                            {/* TRUST BADGES (Requested by User) */}
                            <div className="flex items-center gap-6">

                                <div className="flex flex-col items-center gap-1 group">
                                    <div className="w-12 h-12 rounded-full bg-[#E8F5E9] border border-[#A5D6A7] flex items-center justify-center text-[#2E7D32] shadow-sm group-hover:scale-110 transition-transform">
                                        <Leaf className="w-6 h-6" />
                                    </div>
                                    <span className="text-[10px] uppercase font-bold text-[#2E7D32] tracking-wider">Sustainable</span>
                                </div>
                                <div className="flex flex-col items-center gap-1 group">
                                    <div className="w-12 h-12 rounded-full bg-[#E8F5E9] border border-[#A5D6A7] flex items-center justify-center text-[#2E7D32] shadow-sm group-hover:scale-110 transition-transform">
                                        <ShieldCheck className="w-6 h-6" />
                                    </div>
                                    <span className="text-[10px] uppercase font-bold text-[#2E7D32] tracking-wider">Warranty</span>
                                </div>
                            </div>

                        </motion.div>
                    </div>

                    {hasSlider && (
                        <div className="md:w-1/2 relative mt-10 md:mt-0 w-full">
                            <div
                                className="relative aspect-square md:aspect-4/3 bg-white rounded-4xl overflow-hidden group touch-pan-y"
                                onTouchStart={onTouchStart}
                                onTouchMove={onTouchMove}
                                onTouchEnd={onTouchEnd}
                                onMouseEnter={() => setIsPaused(true)}
                                onMouseLeave={() => setIsPaused(false)}
                            >

                                {/* Slider Image (No Animation) */}
                                <div className="absolute inset-0 w-full h-full z-10">
                                    <Link href={`/${heroProducts[currentSlide].id}`} className="block w-full h-full cursor-pointer relative">
                                        <Image
                                            src={heroProducts[currentSlide].image}
                                            alt={heroProducts[currentSlide].name}
                                            fill
                                            priority
                                            sizes="(max-width: 768px) 100vw, 50vw"
                                            className="object-contain mix-blend-multiply"
                                        />
                                    </Link>
                                </div>

                                {/* Navigation Arrows (Hidden initially, Visible on Hover) */}
                                {hasMultipleSlides && (
                                    <div className="absolute inset-0 flex items-center justify-between px-4 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                                        <button onClick={(e) => { e.stopPropagation(); prevSlide(); }} className="w-10 h-10 rounded-full bg-white/80 backdrop-blur shadow-md flex items-center justify-center hover:bg-white text-[#1A1A1A] pointer-events-auto transition-transform hover:scale-110">
                                            <ChevronLeft className="w-5 h-5" />
                                        </button>
                                        <button onClick={(e) => { e.stopPropagation(); nextSlide(); }} className="w-10 h-10 rounded-full bg-white/80 backdrop-blur shadow-md flex items-center justify-center hover:bg-white text-[#1A1A1A] pointer-events-auto transition-transform hover:scale-110">
                                            <ChevronRight className="w-5 h-5" />
                                        </button>
                                    </div>
                                )}


                            </div>

                            {/* Product Info Card (Below Image) */}
                            <motion.div
                                key={`info-${currentSlide}`}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="mt-4 bg-white px-5 py-3 rounded-full shadow-sm border cursor-pointer hover:shadow-md transition-all flex items-center gap-3 w-fit mx-auto"
                                onClick={() => window.location.href = `/${heroProducts[currentSlide].id}`}
                            >
                                <div className="min-w-0">
                                    <p className="text-[10px] text-[#7C9082] font-bold uppercase tracking-wider">{heroProducts[currentSlide].tag}</p>
                                    <p className="font-serif font-bold text-[#1A1A1A] text-sm truncate max-w-[200px]">{heroProducts[currentSlide].name.split('|')[0].trim()}</p>
                                </div>
                                <div className="text-sm font-semibold text-[#1A1A1A] whitespace-nowrap border-l pl-3 border-gray-200">{heroProducts[currentSlide].price}</div>
                                <ArrowUpRight className="w-4 h-4 text-gray-400 shrink-0" />
                            </motion.div>

                            {/* Pagination Dots (Below Slider) */}
                            <div className="flex justify-center gap-2 mt-4">
                                {heroProducts.map((_, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setCurrentSlide(idx)}
                                        className={`h-2 rounded-full transition-all duration-300 ${currentSlide === idx ? "bg-[#1A1A1A] w-6" : "bg-gray-300 w-2 hover:bg-gray-400"
                                            }`}
                                    />
                                ))}
                            </div>

                            {/* Decorative Elements */}
                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#DCE5DF] rounded-full blur-3xl opacity-60 pointer-events-none"></div>
                            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-[#E8E0D5] rounded-full blur-3xl opacity-60 pointer-events-none"></div>
                        </div>
                    )}

                </div>

            </div>
        </section>
    );
}
