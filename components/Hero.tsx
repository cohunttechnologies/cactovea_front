"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Hero() {
    return (
        <section className="relative h-[65vh] w-full overflow-hidden flex items-center justify-center">
            {/* Background (Video Placeholder or Image) */}
            <div className="absolute inset-0 bg-neutral-900">
                {/* In production, use a video tag here */}
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-70"></div>
                <div className="absolute inset-0 bg-black/30"></div>
            </div>

            <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
                <motion.span
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="inline-block mb-4 text-sm md:text-base font-medium tracking-[0.2em] uppercase text-primary-foreground/90"
                >
                    Sustainable Luxury Reimagined
                </motion.span>

                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold mb-6 tracking-tight leading-none"
                >
                    The Future of <br className="hidden md:block" /> <span className="text-primary italic">Leather is Cactus</span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-lg md:text-xl text-white/90 mb-10 max-w-2xl mx-auto font-light"
                >
                    Cruelty-free, organic, and durable. Discover the new standard of conscious fashion.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <Link
                        href="/collections/all"
                        className="inline-flex items-center gap-2 bg-white text-neutral-900 px-8 py-4 rounded-full font-medium transition-transform hover:scale-105"
                    >
                        Shop New Arrivals <ArrowRight className="w-4 h-4" />
                    </Link>
                </motion.div>
            </div>
        </section>
    );
}
