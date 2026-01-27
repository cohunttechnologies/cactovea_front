"use client";

import { useState } from "react";
import { motion } from "framer-motion";

const steps = [
    {
        id: "01",
        title: "Selective Harvest",
        desc: "We cut only the mature leaves of the Nopal cactus, leaving the plant intact to regenerate fully every 6-8 months.",
        image: "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&w=1200&q=80",
    },
    {
        id: "02",
        title: "Sun Drying",
        desc: "The leaves are mashed and dried under the natural sun for 3 days. No ovens, no extra energy usage.",
        image: "https://images.unsplash.com/photo-1532509854226-a2d9d8e66f8e?auto=format&fit=crop&w=1200&q=80",
    },
    {
        id: "03",
        title: "Bio-Alchemy",
        desc: "The organic raw material is mixed with non-toxic bio-polymers to create a durable, molecular bond.",
        image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80",
    },
    {
        id: "04",
        title: "Vegan Leather",
        desc: "The final result is a buttery soft, breathable, and highly durable material ready for fashion.",
        image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=80",
    },
];

export default function ProcessStory() {
    return (
        <section className="py-20 bg-[#f4f1ea] min-h-screen flex flex-col justify-center overflow-hidden">
            <div className="container mx-auto px-4 max-w-7xl">

                {/* Header */}
                <div className="text-center mb-12">
                    <span className="text-[#2e5c38] font-bold tracking-[0.2em] text-xs uppercase mb-3 block">Our Sustainable Journey</span>
                    <h2 className="text-4xl md:text-5xl font-serif font-bold text-[#2e5c38] mb-4">From Plant to Purse</h2>
                    <p className="text-gray-500 max-w-xl mx-auto text-lg">
                        Discover the sustainable art of creating organic Cactus Leather.
                    </p>
                </div>

                {/* Accordion Container */}
                <div className="flex flex-col md:flex-row h-[450px] w-full gap-4">
                    {steps.map((step) => (
                        <div
                            key={step.id}
                            className={`group relative flex-1 hover:flex-[3] transition-[flex] duration-700 ease-in-out rounded-3xl overflow-hidden cursor-pointer shadow-2xl`}
                        >
                            {/* Background Image */}
                            <div
                                className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-110"
                                style={{ backgroundImage: `url(${step.image})` }}
                            ></div>

                            {/* Overlay Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 z-10"></div>

                            {/* Content */}
                            <div className="absolute bottom-0 left-0 w-full p-8 z-20 text-white transform translate-y-6 group-hover:translate-y-0 transition-transform duration-500 ease-out">
                                <span className="text-sm font-bold tracking-[0.2em] uppercase opacity-80 mb-2 block text-[#A5D6A7]">Step {step.id}</span>
                                <h3 className="text-3xl font-serif font-bold mb-3 whitespace-nowrap">{step.title}</h3>

                                {/* Description (Reveal on Hover) */}
                                <div className="max-h-0 opacity-0 group-hover:max-h-40 group-hover:opacity-100 transition-all duration-700 ease-in-out delay-100 overflow-hidden">
                                    <p className="text-gray-200 text-base leading-relaxed pb-2">
                                        {step.desc}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
}
