"use client";

import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";

const products = [
    {
        id: 1,
        name: "The Classic Tote",
        price: "₹4,999",
        image: "https://images.unsplash.com/photo-1590874102907-3354eb63690f?auto=format&fit=crop&q=80",
        color: "Cactus Green",
    },
    {
        id: 2,
        name: "Office Messenger",
        price: "₹6,499",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80",
        color: "Charcoal Black",
    },
    {
        id: 3,
        name: "Weekend Crossbody",
        price: "₹3,299",
        image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80",
        color: "Sand Beige",
    },
    {
        id: 4,
        name: "Minimalist Wallet",
        price: "₹1,499",
        image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80",
        color: "Olive",
    },
];

export default function TrendingSlider() {
    return (
        <section className="py-24 border-b border-border">
            <div className="container mx-auto px-4 mb-10 flex items-end justify-between">
                <div>
                    <h2 className="text-3xl md:text-4xl font-serif font-bold mb-2 tracking-tight">Trending Now</h2>
                    <p className="text-muted-foreground">Our most loved sustainable pieces.</p>
                </div>
                <Link href="/collections/all" className="hidden md:flex items-center gap-2 text-primary font-medium hover:underline underline-offset-4">
                    View All <ArrowRight className="w-4 h-4" />
                </Link>
            </div>

            <div className="container mx-auto px-4 overflow-x-auto pb-8 no-scrollbar">
                <div className="flex gap-6 min-w-max">
                    {products.map((product, index) => (
                        <motion.div
                            key={product.id}
                            initial={{ opacity: 0, x: 50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            viewport={{ once: true }}
                            className="group relative w-72 md:w-80"
                        >
                            <div className="relative aspect-[3/4] bg-secondary/20 rounded-lg overflow-hidden mb-4">
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                                />
                                {/* Quick Add Button */}
                                <button className="absolute bottom-4 right-4 bg-white p-3 rounded-full shadow-lg opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-primary hover:text-white">
                                    <ShoppingBag className="w-5 h-5" />
                                </button>
                            </div>

                            <h3 className="font-serif font-bold text-lg">{product.name}</h3>
                            <p className="text-muted-foreground text-sm mb-2">{product.color}</p>
                            <p className="font-medium text-primary">{product.price}</p>
                        </motion.div>
                    ))}
                </div>
            </div>

            <div className="container mx-auto px-4 mt-6 md:hidden text-center">
                <Link href="/collections/all" className="inline-flex items-center gap-2 text-primary font-medium hover:underline underline-offset-4">
                    View All <ArrowRight className="w-4 h-4" />
                </Link>
            </div>
        </section>
    );
}
