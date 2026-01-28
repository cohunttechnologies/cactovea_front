"use client";

import Link from "next/link";
import { ShoppingBag, Menu, User, Heart, X, Home, Globe, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    // Handle Scroll Effect
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <>
            {/* 1. ANNOUNCEMENT BAR */}
            {/* 1. ANNOUNCEMENT BAR */}
            <div className="bg-[#1A1A1A] text-white px-4 py-2 flex justify-between items-center relative z-[60]">
                {/* Invisible spacer to center the text */}
                <div className="w-32 hidden md:block"></div>

                <div className="text-[10px] md:text-xs font-bold tracking-widest text-center uppercase flex-1">
                    Free Shipping on all orders above ₹2499 | Sustainable Luxury
                </div>

                <div className="w-32 flex justify-end">
                    <div className="flex items-center bg-white rounded-sm px-2 py-0.5 cursor-pointer hover:bg-gray-100 transition-colors group shadow-sm">
                        <Globe className="w-3 h-3 text-[#1A1A1A] mr-1" />
                        <select className="bg-transparent text-[#1A1A1A] text-[10px] font-bold border-none outline-none cursor-pointer uppercase appearance-none pr-1">
                            <option value="INR">INR</option>
                            <option value="USD">USD</option>
                            <option value="EUR">EUR</option>
                            <option value="GBP">GBP</option>
                            <option value="AED">AED</option>
                        </select>
                        <ChevronDown className="w-3 h-3 text-[#1A1A1A]" />
                    </div>
                </div>
            </div>

            {/* 2. MAIN NAVIGATION */}
            <nav className={`sticky top-0 z-[100] w-full transition-all duration-300 ${scrolled ? 'bg-white shadow-sm py-2' : 'bg-transparent py-4'}`}>
                <div className="container mx-auto px-4 md:px-8">
                    <div className="grid grid-cols-3 items-center">

                        {/* LEFT: DESKTOP MENU & MOBILE HAMBURGER */}
                        <div className="flex items-center justify-start">
                            <button className="md:hidden" onClick={() => setIsOpen(true)}>
                                <Menu className="h-6 w-6 text-[#1A1A1A]" />
                            </button>

                            <div className="hidden md:flex gap-8 text-xs font-bold tracking-widest uppercase text-[#1A1A1A]">
                                <Link href="/" className="hover:text-[#5C7A65] transition-colors"><Home className="w-4 h-4" /></Link>
                                <Link href="/collections/all" className="hover:text-[#5C7A65] transition-colors whitespace-nowrap">Shop All</Link>
                                <Link href="/collections/office" className="hover:text-[#5C7A65] transition-colors">Office</Link>
                                <Link href="/pages/corporate" className="hover:text-[#5C7A65] transition-colors">Corporate</Link>
                                <Link href="/pages/journal" className="hover:text-[#5C7A65] transition-colors">Journal</Link>
                            </div>
                        </div>

                        {/* CENTER: LOGO */}
                        <div className="flex justify-center">
                            <Link href="/">
                                <img src="/logo.png" alt="Cactovea Logo" className="h-16 w-auto object-contain" />
                            </Link>
                        </div>

                        {/* RIGHT: ICONS */}
                        <div className="flex items-center justify-end gap-6 text-[#1A1A1A]">
                            <img src="/peta-vegan-logo.png" alt="PETA Approved" className="hidden md:block h-14 w-auto object-contain mr-4" />
                            <Link href="/account?tab=wishlist" className="hidden md:block hover:scale-110 transition-transform">
                                <Heart className="w-5 h-5" />
                            </Link>
                            <Link href="/account" className="hidden md:block hover:scale-110 transition-transform">
                                <User className="w-5 h-5" />
                            </Link>
                            <Link href="/cart" className="relative hover:scale-110 transition-transform">
                                <ShoppingBag className="w-5 h-5" />
                                <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#5C7A65] text-[9px] text-white font-bold">
                                    0
                                </span>
                            </Link>
                        </div>

                    </div>
                </div>
            </nav>

            {/* 3. MOBILE MENU OVERLAY */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 z-[140] bg-black/60 backdrop-blur-sm md:hidden"
                        />

                        {/* Side Drawer */}
                        <motion.div
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ type: "tween", duration: 0.3 }}
                            className="fixed top-0 left-0 bottom-0 z-[150] w-[85%] max-w-[340px] bg-white flex flex-col md:hidden overflow-y-auto"
                        >
                            {/* Drawer Header */}
                            <div className="bg-[#232F3E] text-white p-4 pt-12 flex items-center gap-3">
                                <div className="bg-white/10 p-1 rounded-full">
                                    <User className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[18px] font-bold leading-tight">Hello, Sign in</span>
                                    <span className="text-[12px] text-gray-300">My Account & Orders</span>
                                </div>
                                <button onClick={() => setIsOpen(false)} className="ml-auto text-white">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Drawer Content */}
                            <div className="flex flex-col py-2">

                                {/* Section 1: Trending */}
                                <div className="py-2 border-b border-gray-200">
                                    <h3 className="px-5 py-2 text-[18px] font-bold text-[#1A1A1A]">Trending</h3>
                                    <Link href="/collections/all" onClick={() => setIsOpen(false)} className="px-5 py-3 text-[14px] text-[#1A1A1A] font-medium flex justify-between items-center bg-white hover:bg-gray-50">
                                        Best Sellers <ChevronDown className="w-4 h-4 -rotate-90 text-gray-400" />
                                    </Link>
                                    <Link href="/collections/new" onClick={() => setIsOpen(false)} className="px-5 py-3 text-[14px] text-[#1A1A1A] font-medium flex justify-between items-center bg-white hover:bg-gray-50">
                                        New Releases <ChevronDown className="w-4 h-4 -rotate-90 text-gray-400" />
                                    </Link>
                                </div>

                                {/* Section 2: Shop By Department */}
                                <div className="py-2 border-b border-gray-200">
                                    <h3 className="px-5 py-2 text-[18px] font-bold text-[#1A1A1A]">Shop By Department</h3>
                                    <Link href="/collections/office" onClick={() => setIsOpen(false)} className="px-5 py-3 text-[14px] text-[#1A1A1A] font-medium flex justify-between items-center bg-white hover:bg-gray-50">
                                        Office Collection <ChevronDown className="w-4 h-4 -rotate-90 text-gray-400" />
                                    </Link>
                                    <Link href="/pages/corporate" onClick={() => setIsOpen(false)} className="px-5 py-3 text-[14px] text-[#1A1A1A] font-medium flex justify-between items-center bg-white hover:bg-gray-50">
                                        Corporate Gifting <ChevronDown className="w-4 h-4 -rotate-90 text-gray-400" />
                                    </Link>
                                    <Link href="/collections/accessories" onClick={() => setIsOpen(false)} className="px-5 py-3 text-[14px] text-[#1A1A1A] font-medium flex justify-between items-center bg-white hover:bg-gray-50">
                                        Laptop Sleeves <ChevronDown className="w-4 h-4 -rotate-90 text-gray-400" />
                                    </Link>
                                </div>

                                {/* Section 3: Programs & Features */}
                                <div className="py-2 border-b border-gray-200">
                                    <h3 className="px-5 py-2 text-[18px] font-bold text-[#1A1A1A]">Programs & Features</h3>
                                    <Link href="/pages/journal" onClick={() => setIsOpen(false)} className="px-5 py-3 text-[14px] text-[#1A1A1A] font-medium flex justify-between items-center bg-white hover:bg-gray-50">
                                        The Sustainable Journal <ChevronDown className="w-4 h-4 -rotate-90 text-gray-400" />
                                    </Link>
                                    <Link href="/pages/about" onClick={() => setIsOpen(false)} className="px-5 py-3 text-[14px] text-[#1A1A1A] font-medium flex justify-between items-center bg-white hover:bg-gray-50">
                                        About Cactovea <ChevronDown className="w-4 h-4 -rotate-90 text-gray-400" />
                                    </Link>
                                </div>

                                {/* Section 4: Settings */}
                                <div className="py-2">
                                    <h3 className="px-5 py-2 text-[18px] font-bold text-[#1A1A1A]">Help & Settings</h3>
                                    <Link href="/account" onClick={() => setIsOpen(false)} className="px-5 py-3 text-[14px] text-[#1A1A1A] font-medium flex justify-between items-center bg-white hover:bg-gray-50">
                                        Your Account <ChevronDown className="w-4 h-4 -rotate-90 text-gray-400" />
                                    </Link>
                                    <div className="px-5 py-3 text-[14px] text-[#1A1A1A] font-medium flex justify-between items-center bg-white hover:bg-gray-50 cursor-pointer">
                                        Customer Service <ChevronDown className="w-4 h-4 -rotate-90 text-gray-400" />
                                    </div>
                                    <div className="px-5 py-3 text-[14px] text-[#1A1A1A] font-medium flex justify-between items-center bg-white hover:bg-gray-50 cursor-pointer">
                                        Sign Out <ChevronDown className="w-4 h-4 -rotate-90 text-gray-400" />
                                    </div>
                                </div>

                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
