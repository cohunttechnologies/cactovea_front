"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ShoppingBag, ArrowUpRight, Heart, Star, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import AuthModal from "@/components/AuthModal";

// Dummy Data Generator
const womanCategories = ["All Bestsellers", "Tote", "Shoulder", "Top Handle", "Crossbody", "Mini & Micro", "Workwear"];
const manCategories = ["All Bestsellers", "Laptop Bags", "Briefcases", "Messengers", "Backpacks", "Wallets"];
const comboCategories = ["All Bestsellers", "Gift Set", "Bag + Wallet", "Bag + Belt", "Travel Set", "Office Set"];

const allCategories = Array.from(new Set([...womanCategories, ...manCategories, ...comboCategories]));

// Pool of images to simulate multiple angles
const imagePool = [
    "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1590874102907-73548774ff09?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?auto=format&fit=crop&q=80"
];

const products = allCategories.reduce((acc, cat) => {
    acc[cat] = Array.from({ length: 8 }).map((_, i) => {
        const basePrice = 4000 + (i * 500);
        const isDiscounted = i % 3 === 0;
        const originalPrice = isDiscounted ? basePrice + 1500 : null;
        const discountPercent = isDiscounted ? Math.round(((originalPrice! - basePrice) / originalPrice!) * 100) : null;

        // Mock Variants for specific items (e.g., first and fourth item of each category)
        const hasVariants = i === 0 || i === 3;
        const variants = hasVariants ? [
            {
                colorName: "Midnight Black",
                colorCode: "#1A1A1A",
                price: basePrice,
                originalPrice: originalPrice,
                images: [
                    imagePool[(i) % imagePool.length],
                    imagePool[(i + 1) % imagePool.length],
                ]
            },
            {
                colorName: "Desert Sand",
                colorCode: "#D2B48C",
                price: basePrice + 500, // Different price
                originalPrice: originalPrice ? originalPrice + 500 : null,
                images: [
                    imagePool[(i + 2) % imagePool.length],
                    imagePool[(i + 3) % imagePool.length],
                ]
            },
            {
                colorName: "Forest Green",
                colorCode: "#2E4A3B",
                price: basePrice + 200,
                originalPrice: null,
                images: [
                    imagePool[(i + 4) % imagePool.length],
                    imagePool[(i + 5) % imagePool.length],
                ]
            }
        ] : [];

        return {
            id: `${cat.replace(/\s+/g, '-').toLowerCase()}-${i}`,
            name: `${cat} ${i % 2 === 0 ? 'Classic' : 'Signature'}`,
            price: basePrice, // Base price as number for logic
            originalPrice: originalPrice,
            discountPercent: discountPercent,
            rating: (4 + (i * 0.1) % 1).toFixed(1),
            images: [
                imagePool[(i) % imagePool.length],
                imagePool[(i + 1) % imagePool.length],
                imagePool[(i + 2) % imagePool.length],
            ],
            tag: i === 0 ? "Bestseller" : i === 2 ? "New" : (isDiscounted ? "Sale" : null),
            variants: variants
        };
    });
    return acc;
}, {} as Record<string, any[]>);

// Individual Product Card Component
function ProductCard({ item }: { item: any }) {
    const { data: session } = useSession();
    const [currentImageIdx, setCurrentImageIdx] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const [selectedVariant, setSelectedVariant] = useState(item.variants.length > 0 ? item.variants[0] : null);
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [isInWishlist, setIsInWishlist] = useState(false);
    const [wishlistLoading, setWishlistLoading] = useState(false);

    useEffect(() => {
        if (session?.user) {
            fetch(`/api/wishlist?productId=${item.id}`)
                .then(r => r.json())
                .then(data => setIsInWishlist(data.inWishlist))
                .catch(() => {});
        }
    }, [session, item.id]);

    const toggleWishlist = useCallback(async (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();

        if (!session?.user) {
            setIsAuthOpen(true);
            return;
        }

        setWishlistLoading(true);
        try {
            if (isInWishlist) {
                await fetch(`/api/wishlist?productId=${item.id}`, { method: "DELETE" });
                setIsInWishlist(false);
            } else {
                await fetch("/api/wishlist", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ productId: item.id }),
                });
                setIsInWishlist(true);
            }
        } catch {}
        setWishlistLoading(false);
    }, [session, isInWishlist, item.id]);

    // Determine current display values
    const images = selectedVariant ? selectedVariant.images : item.images;
    const currentPrice = selectedVariant ? selectedVariant.price : item.price;
    const currentOriginalPrice = selectedVariant ? selectedVariant.originalPrice : item.originalPrice;

    // Calculate display strings
    const displayPriceStr = `₹${currentPrice.toLocaleString()}`;
    const displayOriginalPriceStr = currentOriginalPrice ? `₹${currentOriginalPrice.toLocaleString()}` : null;
    const displayDiscount = currentOriginalPrice ? `${Math.round(((currentOriginalPrice - currentPrice) / currentOriginalPrice) * 100)}% OFF` : null;


    const nextImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setCurrentImageIdx((prev) => (prev + 1) % images.length);
    };

    const prevImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setCurrentImageIdx((prev) => (prev - 1 + images.length) % images.length);
    };

    const handleVariantClick = (e: React.MouseEvent, variant: any) => {
        e.stopPropagation();
        e.preventDefault();
        setSelectedVariant(variant);
        setCurrentImageIdx(0); // Reset visual to first image of new variant
    };

    return (
        <>
        <Link href={`/${item.id}`} className="block group cursor-pointer" onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
            {/* Image Area */}
            <div className="relative aspect-3/4 bg-[#F5F5F5] overflow-hidden mb-4 rounded-sm">
                {/* Main Image */}
                <img
                    src={images[currentImageIdx]}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Tags */}
                {item.tag && (
                    <span className={`absolute top-0 left-0 text-white text-[10px] font-bold px-3 py-1 uppercase tracking-wider z-10 ${item.tag === 'Sale' ? 'bg-[#D32F2F]' : 'bg-[#1A1A1A]'}`}>
                        {item.tag}
                    </span>
                )}

                {/* Rating Badge (Top Right) */}
                <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/90 backdrop-blur px-2 py-1 rounded-full shadow-sm z-10">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-[10px] font-bold text-[#1A1A1A]">{item.rating}</span>
                </div>

                {/* Slider Arrows */}
                <div className={`absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-2 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
                    <button
                        onClick={prevImage}
                        className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-[#1A1A1A] flex items-center justify-center shadow-md backdrop-blur-sm transition-transform hover:scale-110"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                        onClick={nextImage}
                        className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-[#1A1A1A] flex items-center justify-center shadow-md backdrop-blur-sm transition-transform hover:scale-110"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>

                {/* Sub-Image Dots */}
                <div className={`absolute bottom-16 inset-x-0 flex justify-center gap-1.5 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
                    {images.map((_: any, idx: number) => (
                        <div
                            key={idx}
                            className={`w-1.5 h-1.5 rounded-full shadow-sm transition-colors ${idx === currentImageIdx ? 'bg-white' : 'bg-white/50'}`}
                        />
                    ))}
                </div>

                {/* Hover Actions (Bottom Aligned) */}
                <div className="absolute inset-x-0 bottom-4 flex justify-center gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0 z-20">
                    <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition-colors shadow-lg border border-gray-100">
                        <ShoppingBag className="w-4 h-4" />
                    </button>
                    <button
                        onClick={toggleWishlist}
                        disabled={wishlistLoading}
                        className={`w-10 h-10 bg-white rounded-full flex items-center justify-center transition-colors shadow-lg border border-gray-100 ${isInWishlist ? 'text-red-500' : 'text-[#1A1A1A] hover:text-red-500'}`}
                    >
                        {wishlistLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Heart className={`w-4 h-4 ${isInWishlist ? 'fill-current' : ''}`} />
                        )}
                    </button>
                </div>
            </div>

            {/* Details */}
            <div className="text-center group-hover:-translate-y-1 transition-transform duration-300">
                <h3 className="font-serif text-lg text-[#1A1A1A] mb-1">{item.name}</h3>

                {/* Price & Rating */}
                <div className="flex flex-col items-center gap-1 mb-2">
                    <div className="flex items-center gap-2">
                        <span className={`text-sm font-medium ${displayOriginalPriceStr ? 'text-[#D32F2F]' : 'text-gray-900'}`}>{displayPriceStr}</span>
                        {displayOriginalPriceStr && (
                            <>
                                <span className="text-xs text-gray-400 line-through">{displayOriginalPriceStr}</span>
                                <span className="text-[10px] font-bold text-[#D32F2F] border border-[#D32F2F] px-1 rounded-sm">{displayDiscount}</span>
                            </>
                        )}
                    </div>
                </div>

                {/* Variant Swatches */}
                {item.variants && item.variants.length > 0 && (
                    <div className="flex justify-center gap-2 mt-2 h-4">
                        {item.variants.map((variant: any, idx: number) => (
                            <button
                                key={idx}
                                onClick={(e) => handleVariantClick(e, variant)}
                                className={`w-3 h-3 rounded-full border border-gray-200 shadow-sm transition-transform hover:scale-125 ${selectedVariant?.colorName === variant.colorName ? 'ring-1 ring-offset-2 ring-[#1A1A1A] scale-110' : ''}`}
                                style={{ backgroundColor: variant.colorCode }}
                                title={variant.colorName}
                            />
                        ))}
                    </div>
                )}
            </div>
        </Link>
        <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} defaultTab="login" />
        </>
    );
}

export default function CategoryShowcase() {
    const [genderTab, setGenderTab] = useState<"Woman" | "Man" | "Combo">("Woman");
    const [activeTab, setActiveTab] = useState("All Bestsellers");

    const currentCategories = genderTab === "Woman" ? womanCategories : genderTab === "Man" ? manCategories : comboCategories;

    return (
        <section className="pt-4 pb-10 bg-white px-4 md:px-8">
            <div className="container mx-auto max-w-7xl">

                {/* 1. HEADER & TABS */}
                <div className="text-center mb-12">
                    <span className="text-xs font-bold tracking-[0.2em] text-[#5C7A65] uppercase mb-4 block">Handcrafted Excellence</span>
                    <h2 className="text-4xl md:text-5xl font-serif font-medium text-[#1A1A1A] mb-8">
                        Curated Collection
                    </h2>

                </div>

                {/* STICKY CONTROLS CONTAINER */}
                <div className="sticky top-12.5 md:top-16.25 z-40 bg-white pt-4 pb-4 mb-8 transition-all border-b border-gray-100 -mx-4 md:-mx-8 px-4 md:px-8">
                    {/* Gender Switcher */}
                    <div className="flex justify-center gap-8 mb-4">
                        {["Woman", "Man", "Combo"].map((gender) => (
                            <button
                                key={gender}
                                onClick={() => {
                                    setGenderTab(gender as "Woman" | "Man" | "Combo");
                                    setActiveTab("All Bestsellers"); // Reset to All of new gender
                                    window.scrollTo({ top: window.scrollY - 1, behavior: 'smooth' }); // Trigger scroll to ensure sticky recalculation if needed
                                }}
                                className={`text-lg font-serif transition-colors relative pb-1 ${genderTab === gender ? "text-[#1A1A1A] font-bold" : "text-gray-400 hover:text-gray-600"
                                    }`}
                            >
                                {gender}
                                {genderTab === gender && (
                                    <motion.div
                                        layoutId="activeGender"
                                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1A1A1A]"
                                    />
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Minimalist Underline Tabs */}
                    <div className="flex flex-nowrap md:flex-wrap overflow-x-auto md:overflow-visible justify-start md:justify-center gap-6 md:gap-12 pb-1 w-full px-4 md:px-0 scrollbar-hide [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {currentCategories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setActiveTab(cat)}
                                className={`text-sm font-bold tracking-widest uppercase pb-4 relative transition-colors whitespace-nowrap ${activeTab === cat
                                    ? "text-[#1A1A1A]"
                                    : "text-gray-400 hover:text-gray-600"
                                    }`}
                            >
                                {cat}
                                {activeTab === cat && (
                                    <motion.div
                                        layoutId="activeTab"
                                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1A1A1A]"
                                    />
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 2. PRODUCT GRID */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={`${genderTab}-${activeTab}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8"
                    >
                        {products[activeTab]?.map((item: any) => (
                            <ProductCard key={item.id} item={item} />
                        ))}
                    </motion.div>
                </AnimatePresence>

                {/* View All */}
                <div className="mt-12 text-center">
                    <Link href={`/collections/${genderTab.toLowerCase()}`} className="inline-block px-8 py-3 border border-[#1A1A1A] text-[#1A1A1A] text-xs font-bold uppercase tracking-widest hover:bg-[#1A1A1A] hover:text-white transition-colors">
                        View All {genderTab} Collection
                    </Link>
                </div>

            </div>
        </section>
    );
}
