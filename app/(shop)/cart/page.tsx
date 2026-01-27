"use client";

import { motion } from "framer-motion";
import { Minus, Plus, X, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

// Mock Data
const INITIAL_ITEMS = [
    {
        id: 1,
        name: "The Executive Tote",
        color: "Midnight Black",
        details: "PETA-Approved Vegan Leather",
        price: 295,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&q=80"
    },
    {
        id: 2,
        name: "Cactus Leather Sleeve",
        color: "Desert Sand",
        details: "Fits 13-14\" Devices",
        price: 85,
        quantity: 2,
        image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80"
    }
];

export default function CartPage() {
    const [items, setItems] = useState(INITIAL_ITEMS);

    const subtotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const shipping = 0; // Calculated next step
    const total = subtotal + shipping;

    const updateQuantity = (id: number, change: number) => {
        setItems(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = Math.max(1, item.quantity + change);
                return { ...item, quantity: newQty };
            }
            return item;
        }));
    };

    const removeItem = (id: number) => {
        setItems(prev => prev.filter(item => item.id !== id));
    };

    return (
        <div className="bg-[#F4F1EA] min-h-screen">
            <div className="flex flex-col lg:flex-row min-h-screen">

                {/* LEFT PANEL: IMMERSIVE VISUAL (Sticky on Desktop) */}
                <div className="w-full lg:w-[45%] lg:h-screen lg:sticky lg:top-0 bg-[#1A1A1A] text-white relative flex flex-col justify-between overflow-hidden">
                    {/* Background Image */}
                    <div className="absolute inset-0 opacity-60">
                        <img
                            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80"
                            alt="Atelier Mood"
                            className="w-full h-full object-cover"
                        />
                    </div>

                    {/* Overlay Content */}
                    <div className="relative z-10 p-8 lg:p-16 h-full flex flex-col justify-between">
                        <div>
                            <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] opacity-70 hover:opacity-100 transition-opacity mb-8">
                                <ArrowUpRight className="w-4 h-4 rotate-180" /> Back to Shop
                            </Link>
                            <h1 className="text-6xl lg:text-8xl font-serif font-medium leading-[0.9] tracking-tighter">
                                The <br />
                                <span className="italic">Atelier</span>
                            </h1>
                        </div>

                        <div className="space-y-6">
                            <p className="max-w-md text-lg text-white/80 font-light leading-relaxed">
                                A curated selection of conscious luxury. Designed to endure, crafted to inspire.
                            </p>
                            <div className="h-px w-24 bg-white/30"></div>
                        </div>
                    </div>
                </div>

                {/* RIGHT PANEL: CART LIST & SUMMARY */}
                <div className="w-full lg:w-[55%] pt-24 lg:pt-12 pb-12 px-6 lg:px-20 relative flex flex-col justify-center min-h-screen">

                    {/* SECTION: YOUR SELECTION */}
                    <div className="mb-8">
                        <div className="flex justify-between items-end mb-6 border-b border-[#1A1A1A]/10 pb-4">
                            <h2 className="text-sm font-bold uppercase tracking-widest text-[#1A1A1A]">Your Selection</h2>
                            <span className="text-sm text-gray-400">({items.length} Items)</span>
                        </div>

                        {items.length > 0 ? (
                            <div className="space-y-8">
                                {items.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        layout
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="group"
                                    >
                                        {/* Product Layout: Grid */}
                                        <div className="grid grid-cols-12 gap-4 items-center">
                                            {/* Image - Span 4 */}
                                            <div className="col-span-3 md:col-span-2 aspect-square overflow-hidden bg-gray-100 relative rounded-sm">
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                />
                                            </div>

                                            {/* Content - Span 8 */}
                                            <div className="col-span-9 md:col-span-10 flex flex-col h-full justify-between py-1">
                                                <div>
                                                    <div className="flex justify-between items-start mb-2">
                                                        <h3 className="text-xl md:text-3xl font-serif text-[#1A1A1A] group-hover:text-[#5C7A65] transition-colors cursor-pointer">{item.name}</h3>
                                                        <span className="text-lg font-medium font-serif">${item.price}</span>
                                                    </div>
                                                    <p className="text-gray-500 text-sm mb-1">{item.color}</p>
                                                    <p className="text-xs text-gray-400 uppercase tracking-wider">{item.details}</p>
                                                </div>

                                                <div className="flex justify-between items-end mt-6">
                                                    {/* Custom Quantity Control */}
                                                    <div className="flex items-center gap-4">
                                                        <button
                                                            onClick={() => updateQuantity(item.id, -1)}
                                                            className="w-8 h-8 flex items-center justify-center border border-black/10 hover:border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition-all rounded-full"
                                                        >
                                                            <Minus className="w-3 h-3" />
                                                        </button>
                                                        <span className="text-lg font-serif w-4 text-center">{item.quantity}</span>
                                                        <button
                                                            onClick={() => updateQuantity(item.id, 1)}
                                                            className="w-8 h-8 flex items-center justify-center border border-black/10 hover:border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition-all rounded-full"
                                                        >
                                                            <Plus className="w-3 h-3" />
                                                        </button>
                                                    </div>

                                                    {/* Remove Link */}
                                                    <button
                                                        onClick={() => removeItem(item.id)}
                                                        className="text-[10px] font-bold uppercase tracking-widest text-red-900/50 hover:text-red-700 transition-colors"
                                                    >
                                                        Remove Item
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-20 text-center">
                                <span className="block text-6xl mb-4 opacity-10">✕</span>
                                <h3 className="text-2xl font-serif text-[#1A1A1A] mb-4">Your bag is empty</h3>
                                <p className="text-gray-500 mb-8">Discover our new arrivals for the season.</p>
                                <Link href="/" className="inline-block border-b border-[#1A1A1A] pb-1 text-[#1A1A1A] font-bold uppercase tracking-widest hover:text-[#5C7A65] hover:border-[#5C7A65] transition-colors">
                                    Start Shopping
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* SECTION: SUMMARY FOOTER */}
                    {items.length > 0 && (
                        <div className="mt-8 pt-6 border-t border-[#1A1A1A]/10">
                            <div className="flex justify-between items-end mb-8">
                                <div className="space-y-1">
                                    <p className="text-sm text-gray-500">Subtotal</p>
                                    <p className="text-xs text-gray-400">Shipping calculated at checkout</p>
                                </div>
                                <div className="text-3xl font-serif text-[#1A1A1A]">
                                    ${total}
                                </div>
                            </div>

                            <button className="w-full bg-[#1A1A1A] text-white py-5 text-sm font-bold uppercase tracking-[0.2em] hover:bg-[#5C7A65] transition-colors flex items-center justify-between px-8 group rounded-sm shadow-xl">
                                <span>Proceed to Checkout</span>
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </button>
                            <p className="text-center mt-4 text-[10px] text-gray-400 uppercase tracking-wider">
                                Secure Checkout • Free Returns
                            </p>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
