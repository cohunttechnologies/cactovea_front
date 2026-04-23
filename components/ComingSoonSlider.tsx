"use client";

import { motion } from "framer-motion";
import { Sparkles, CalendarClock } from "lucide-react";

const upcomingProducts = [
    {
        id: 1,
        name: "The Terra Backpack",
        type: "Adventure Collection",
        image: "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&q=80",
        releaseDate: "Expected: Next Month",
    },
    {
        id: 2,
        name: "Midnight Clutch",
        type: "Evening Edit",
        image: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&q=80",
        releaseDate: "Expected: Fall 2026",
    },
    {
        id: 3,
        name: "Urban Briefcase",
        type: "Essentials",
        image: "https://images.unsplash.com/photo-1554342872-034a06541bad?auto=format&fit=crop&q=80",
        releaseDate: "In Production",
    },
    {
        id: 4,
        name: "Eco-chic Wallet",
        type: "Accessories",
        image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80",
        releaseDate: "Coming Soon",
    },
];

export default function ComingSoonSlider() {
    return (
        <section className="py-24 bg-neutral-950 text-white overflow-hidden relative border-y border-neutral-900">
            {/* Luxurious glowing background elements */}
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] opacity-60 pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-white/5 rounded-full blur-[120px] opacity-40 pointer-events-none" />

            <div className="container mx-auto px-4 mb-20 relative z-10">
                <div className="max-w-2xl">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/10 mb-6 backdrop-blur-md"
                    >
                        <Sparkles className="w-4 h-4 text-primary" />
                        <span className="text-white text-xs font-bold tracking-[0.2em] uppercase">The Future of Luxury</span>
                    </motion.div>
                    
                    <motion.h2 
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1, duration: 0.6 }}
                        className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold mb-6 tracking-tight leading-[1.1]"
                    >
                        Anticipate the <br/><span className="italic font-light text-primary">Extraordinary.</span>
                    </motion.h2>
                    
                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2, duration: 0.6 }}
                        className="text-white/60 text-lg md:text-xl leading-relaxed font-light"
                    >
                        A sneak peek at our upcoming sustainable creations. Masterpieces currently being handcrafted with precision and passion.
                    </motion.p>
                </div>
            </div>

            <div className="w-full overflow-x-auto pb-16 pt-4 no-scrollbar relative z-10 pl-4 md:pl-8 lg:pl-16 cursor-grab active:cursor-grabbing">
                <div className="flex gap-6 md:gap-8 min-w-max pr-8 lg:pr-16">
                    {upcomingProducts.map((product, index) => (
                        <motion.div
                            key={product.id}
                            initial={{ opacity: 0, x: 100 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.15, duration: 0.8, ease: "easeOut" }}
                            viewport={{ once: true }}
                            className="group w-[300px] md:w-[420px] perspective-1000"
                        >
                            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl bg-neutral-900 border border-white/5 transition-transform duration-700 group-hover:-translate-y-2 mb-6">
                                
                                {/* Image with zoom effect */}
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="object-cover w-full h-full transition-all duration-1000 group-hover:scale-110 group-hover:rotate-1"
                                />

                                {/* Floating 'Coming Soon' Badge */}
                                <div className="absolute top-6 right-6 backdrop-blur-md bg-neutral-950/40 border border-white/20 text-white px-4 py-2 rounded-full uppercase tracking-widest text-[10px] font-bold shadow-xl">
                                    Coming Soon
                                </div>
                            </div>

                            {/* Content below the image */}
                            <div className="transform transition-transform duration-500 group-hover:-translate-y-1">
                                <p className="text-primary text-xs tracking-[0.2em] font-bold uppercase mb-2 opacity-80">
                                    {product.type}
                                </p>
                                <h3 className="font-serif text-2xl md:text-3xl font-bold text-white mb-3 leading-tight group-hover:text-primary transition-colors duration-300">
                                    {product.name}
                                </h3>
                                
                                <div className="flex items-center gap-2 text-white/50 text-sm">
                                    <CalendarClock className="w-4 h-4" />
                                    <span>{product.releaseDate}</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
