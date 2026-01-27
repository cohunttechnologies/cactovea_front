"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";

const categories = [
    {
        title: "The 9-to-5 Edit",
        subtitle: "Elevate your workspace",
        link: "/collections/office",
        image: "https://images.unsplash.com/photo-1493962853295-0fd70327578a?auto=format&fit=crop&q=80", // Laptop bag context
        className: "md:col-span-2",
    },
    {
        title: "Weekend Vibes",
        subtitle: "Effortless style",
        link: "/collections/weekend",
        image: "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&q=80", // Tote/Casual
        className: "md:col-span-1",
    },
    {
        title: "Evening Luxe",
        subtitle: "Make a statement",
        link: "/collections/evening",
        image: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&q=80", // Clutch/Evening
        className: "md:col-span-1",
    },
    {
        title: "Travel Essentials",
        subtitle: "Journey responsibly",
        link: "/collections/travel",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80", // Backpack/Duffle
        className: "md:col-span-2",
    },
];

export default function LifestyleGrid() {
    return (
        <section className="py-20 container mx-auto px-4">
            <div className="mb-12 text-center">
                <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4 tracking-tight">Made for Every Moment</h2>
                <p className="text-muted-foreground max-w-lg mx-auto">Explore our collections designed to fit seamlessly into every aspect of your sustainable lifestyle.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {categories.map((cat, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        viewport={{ once: true }}
                        className={`group relative overflow-hidden rounded-lg aspect-[4/3] md:aspect-auto ${cat.className}`}
                    >
                        <Link href={cat.link} className="block w-full h-full">
                            <div
                                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                style={{ backgroundImage: `url(${cat.image})` }}
                            />
                            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />

                            <div className="absolute bottom-6 left-6 text-white p-4">
                                <h3 className="text-2xl font-serif font-bold mb-1">{cat.title}</h3>
                                <p className="text-white/90 text-sm mb-4">{cat.subtitle}</p>
                                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest border-b border-white pb-1 group-hover:border-primary group-hover:text-primary transition-colors">
                                    Shop Now <ArrowUpRight className="w-3 h-3" />
                                </span>
                            </div>
                        </Link>
                    </motion.div>
                ))}
            </div>
        </section>
    );
}
