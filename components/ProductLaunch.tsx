"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import Link from "next/link";

const productImages = [
  "/product-1.png",
  "/product-2.png",
  "/pro1.png",
  "/newpro/green.png",
  "/newpro/blackbag.png"
];

export default function ProductLaunch() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % productImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % productImages.length);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev === 0 ? productImages.length - 1 : prev - 1));
  };

  return (
    <section className="py-24 relative overflow-hidden bg-[#F9F8F6]">
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />

      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24 relative z-10">
          
          {/* Image Slider Side */}
          <div className="w-full lg:w-1/2 relative">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl"
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentIndex}
                  src={productImages[currentIndex]}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="w-full h-full object-cover"
                  alt={`Cactovea Product ${currentIndex + 1}`}
                />
              </AnimatePresence>
              
              {/* Slider Controls */}
              <div className="absolute inset-0 flex items-center justify-between px-4 opacity-0 hover:opacity-100 transition-opacity duration-300">
                <button 
                  onClick={prevImage}
                  className="bg-white/80 backdrop-blur-md p-2 rounded-full text-neutral-800 hover:bg-primary hover:text-white transition-colors"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button 
                  onClick={nextImage}
                  className="bg-white/80 backdrop-blur-md p-2 rounded-full text-neutral-800 hover:bg-primary hover:text-white transition-colors"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>

              {/* Slider Indicators */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3 bg-white/30 backdrop-blur-md px-4 py-2 rounded-full">
                {productImages.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === currentIndex ? "w-6 bg-primary" : "w-2 bg-white/70"
                    }`}
                  />
                ))}
              </div>
            </motion.div>
            
            {/* Floating Badge */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="absolute -bottom-8 -right-4 lg:-right-12 bg-white p-6 rounded-xl shadow-xl border border-neutral-100 max-w-xs hidden md:block"
            >
              <div className="flex gap-1 text-yellow-500 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-sm italic text-neutral-600 font-serif">"The perfect blend of luxury and sustainability. A true masterpiece."</p>
            </motion.div>
          </div>

          {/* Product Info Side */}
          <div className="w-full lg:w-1/2 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-block bg-primary/10 text-primary uppercase text-xs font-bold tracking-widest px-4 py-1.5 rounded-full mb-6">
                New Launch
              </div>
              <h2 className="text-5xl lg:text-6xl font-serif font-bold leading-tight mb-4 text-neutral-900">
                Cactovea <span className="italic text-primary font-light">Althaia</span> Half Moon
              </h2>
              <p className="text-xl text-neutral-600 leading-relaxed font-light">
                A statement of sustainable luxury. Crafted from premium vegan cactus leather, featuring elegant crescent silhouette with gold-tone hardware and buttery-soft finish.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="flex items-baseline gap-4 py-4 border-b border-neutral-200"
            >
              <span className="text-3xl font-semibold text-neutral-900">₹3,599</span>
              <span className="text-lg text-neutral-400 line-through">₹5,999</span>
              <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded">-40% Off</span>
            </motion.div>

            <motion.ul 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="space-y-4 pt-4"
            >
              {[
                "100% Vegan Cactus Leather",
                "Water-resistant & durable finish",
                "PETA-Approved Vegan certification",
                "Ethically handcrafted in India"
              ].map((item, idx) => (
                <li key={idx} className="flex items-center gap-3 text-neutral-700">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  {item}
                </li>
              ))}
            </motion.ul>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="pt-6 flex flex-col sm:flex-row gap-4"
            >
              <Link
                href="/cactovea-althaia-half-moon-hand-bag-for-women-premium-cactus-leather-crescent-handbag-elegant-stylish-hand-bag"
                className="flex-1 bg-neutral-900 text-white px-8 py-4 rounded-full font-medium tracking-wide hover:bg-primary transition-all duration-300 flex items-center justify-center gap-2 group shadow-lg shadow-neutral-900/20"
              >
                Shop Now
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/cactovea-althaia-half-moon-hand-bag-for-women-premium-cactus-leather-crescent-handbag-elegant-stylish-hand-bag"
                className="flex-1 bg-white text-neutral-900 border border-neutral-200 px-8 py-4 rounded-full font-medium tracking-wide hover:border-primary hover:text-primary transition-all duration-300 flex items-center justify-center text-center"
              >
                View Details
              </Link>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
