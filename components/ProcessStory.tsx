"use client";

import { motion } from "framer-motion";
import { Leaf } from "lucide-react";

const steps = [
    {
        id: "01",
        title: "Selective Harvest",
        desc: "We meticulously cut only the mature leaves of the Nopal cactus, leaving the root and the rest of the plant entirely intact. This sustainable practice allows the plant to regenerate fully every 6-8 months, ensuring a continuous and harmonious life cycle.",
        image: "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&w=1200&q=80",
    },
    {
        id: "02",
        title: "Sun Drying",
        desc: "The harvested leaves are carefully mashed and laid out to dry under the natural radiant sun for 3 days. We rely purely on nature's warmth—no ovens, no artificial heating, zero excessive energy usage.",
        image: "https://images.unsplash.com/photo-1532509854226-a2d9d8e66f8e?auto=format&fit=crop&w=1200&q=80",
    },
    {
        id: "03",
        title: "Bio-Alchemy",
        desc: "The sun-dried organic raw material undergoes our patented non-toxic process. It's mixed with specialized bio-polymers to create a durable, flexible, and completely cruelty-free molecular bond.",
        image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80",
    },
    {
        id: "04",
        title: "Vegan Leather",
        desc: "The final masterpiece is a buttery soft, highly breathable, and remarkably durable material. Indistinguishable from premium animal leather, yet entirely born from the desert.",
        image: "/images/vegan-leather-bag.jpg",
    },
];

export default function ProcessStory() {
    return (
        <section className="py-24 bg-[#FDFBF7] relative overflow-hidden">
            {/* Subtle background decoration */}
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-[#dbe7d6] rounded-full blur-[120px] opacity-40 -translate-y-1/2 translate-x-1/3 pointer-events-none" />

            <div className="container mx-auto px-4 max-w-7xl relative z-10">
                {/* Header */}
                <div className="text-center mb-24 md:mb-32">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/20 bg-primary/5 mb-6"
                    >
                        <Leaf className="w-4 h-4 text-primary" />
                        <span className="text-primary font-bold tracking-[0.2em] text-xs uppercase">Our Sustainable Journey</span>
                    </motion.div>
                    
                    <motion.h2 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-6xl font-serif font-bold text-neutral-900 mb-6"
                    >
                        From <span className="text-primary italic font-light">Plant</span> to <span className="text-primary italic font-light">Purse</span>
                    </motion.h2>
                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-neutral-500 max-w-2xl mx-auto text-lg md:text-xl leading-relaxed font-light"
                    >
                        Discover the breathtaking art of crafting organic Cactus Leather. A process as beautiful as the final product.
                    </motion.p>
                </div>

                {/* Alternating Steps */}
                <div className="space-y-32 md:space-y-48">
                    {steps.map((step, index) => {
                        const isEven = index % 2 === 1;
                        
                        return (
                            <div key={step.id} className={`flex flex-col gap-12 lg:gap-24 items-center ${isEven ? 'md:flex-row-reverse' : 'md:flex-row'}`}>
                                
                                {/* Image Side */}
                                <motion.div 
                                    initial={{ opacity: 0, x: isEven ? 50 : -50 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true, margin: "-100px" }}
                                    transition={{ duration: 0.8, ease: "easeOut" }}
                                    className="w-full md:w-1/2 relative group"
                                >
                                    <div className={`absolute inset-0 bg-primary/10 rounded-3xl transform ${isEven ? 'translate-x-4 translate-y-4' : '-translate-x-4 translate-y-4'} transition-transform duration-500 group-hover:translate-x-0 group-hover:translate-y-0`} />
                                    <div className="relative aspect-[4/5] md:aspect-square overflow-hidden rounded-3xl shadow-xl z-10">
                                        <img
                                            src={step.image}
                                            alt={step.title}
                                            className={`w-full h-full object-cover transition-transform duration-1000 ${
                                                step.id === "04" 
                                                    ? "scale-[1.6] md:scale-[1.7] group-hover:scale-[1.7] md:group-hover:scale-[1.8]" 
                                                    : "group-hover:scale-110"
                                            }`}
                                        />
                                    </div>
                                </motion.div>

                                {/* Content Side */}
                                <motion.div 
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: "-100px" }}
                                    transition={{ duration: 0.6, delay: 0.2 }}
                                    className="w-full md:w-1/2 space-y-6 md:px-8"
                                >
                                    <div className="flex items-center gap-4 mb-6">
                                        <span className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary font-bold text-xl">
                                            {step.id}
                                        </span>
                                        <div className="h-px bg-primary/20 flex-1" />
                                    </div>
                                    
                                    <h3 className="text-3xl md:text-5xl font-serif font-bold text-neutral-900 leading-tight">
                                        {step.title}
                                    </h3>
                                    
                                    <p className="text-lg md:text-xl text-neutral-600 leading-relaxed font-light">
                                        {step.desc}
                                    </p>
                                </motion.div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
