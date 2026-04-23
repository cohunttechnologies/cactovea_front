import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { ShoppingBag, Heart, Star, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import AuthModal from "@/components/AuthModal";

export default function ProductCard({ item }: { item: any }) {
    const { data: session } = useSession();
    const [currentImageIdx, setCurrentImageIdx] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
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

    const nextImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setCurrentImageIdx((prev) => (prev + 1) % item.images.length);
    };

    const prevImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setCurrentImageIdx((prev) => (prev - 1 + item.images.length) % item.images.length);
    };

    return (
        <>
            <Link href={`/${item.id}`} className="block group cursor-pointer" onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
                <div className="relative aspect-3/4 bg-[#F5F5F5] overflow-hidden mb-4 rounded-sm">
                    <Image
                        src={item.images[currentImageIdx]}
                        alt={item.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />

                    {item.tag && (
                        <span className={`absolute top-0 left-0 text-white text-[10px] font-bold px-3 py-1 uppercase tracking-wider z-10 ${item.tag === 'Sale' ? 'bg-[#D32F2F]' : 'bg-[#1A1A1A]'}`}>
                            {item.tag}
                        </span>
                    )}

                    {/* Rating — bottom-left on mobile, top-right on desktop */}
                    <div className="absolute bottom-2 left-2 md:bottom-auto md:left-auto md:top-3 md:right-3 flex items-center gap-0.5 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-full shadow-sm z-10">
                        {[1, 2, 3, 4, 5].map((star) => {
                            const rating = parseFloat(item.rating) || 0;
                            const isFull = star <= Math.floor(rating);
                            const isHalf = !isFull && star === Math.ceil(rating) && rating % 1 >= 0.3;
                            return (
                                <span key={star} className="relative inline-block w-3 h-3">
                                    <Star className="w-3 h-3 text-gray-300 absolute inset-0" />
                                    {isFull && <Star className="w-3 h-3 fill-yellow-400 text-yellow-400 absolute inset-0" />}
                                    {isHalf && (
                                        <span className="absolute inset-0 overflow-hidden w-[50%]">
                                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                        </span>
                                    )}
                                </span>
                            );
                        })}
                        <span className="text-[10px] font-bold text-[#1A1A1A] ml-0.5">{item.rating}</span>
                    </div>

                    {/* Wishlist — always visible on mobile (top-right), hover-only on desktop (bottom) */}
                    <button
                        onClick={toggleWishlist}
                        disabled={wishlistLoading}
                        className={`md:hidden absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm [-webkit-tap-highlight-color:transparent] transition-colors ${isInWishlist ? 'text-red-500' : 'text-gray-400'}`}
                    >
                        {wishlistLoading
                            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            : <Heart className={`w-3.5 h-3.5 ${isInWishlist ? 'fill-current' : ''}`} />
                        }
                    </button>

                    {/* Desktop hover: image nav arrows */}
                    <div className={`absolute inset-x-0 top-1/2 -translate-y-1/2 hidden md:flex justify-between px-2 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
                        <button onClick={prevImage} className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-[#1A1A1A] flex items-center justify-center shadow-md backdrop-blur-sm hover:scale-110 transition-transform">
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button onClick={nextImage} className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-[#1A1A1A] flex items-center justify-center shadow-md backdrop-blur-sm hover:scale-110 transition-transform">
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Desktop hover: image dots */}
                    <div className={`absolute bottom-16 inset-x-0 hidden md:flex justify-center gap-1.5 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
                        {item.images.map((_: any, idx: number) => (
                            <div key={idx} className={`w-1.5 h-1.5 rounded-full shadow-sm transition-colors ${idx === currentImageIdx ? 'bg-white' : 'bg-white/50'}`} />
                        ))}
                    </div>

                    {/* Desktop hover: action buttons (bag + heart) */}
                    <div className="absolute inset-x-0 bottom-4 hidden md:flex justify-center gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0 z-20">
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

                <div className="text-center group-hover:-translate-y-1 transition-transform duration-300">
                    <h3 className="font-serif text-lg text-[#1A1A1A] mb-1 truncate">{item.name}</h3>
                    <div className="flex flex-col items-center gap-1 mb-2">
                        <div className="flex items-center gap-2">
                            <span className={`text-sm font-medium ${item.originalPrice ? 'text-[#D32F2F]' : 'text-gray-900'}`}>
                                {typeof item.price === "number" ? `₹${item.price.toLocaleString("en-IN")}` : item.price}
                            </span>
                            {item.originalPrice && (
                                <>
                                    <span className="text-xs text-gray-400 line-through">
                                        {typeof item.originalPrice === "number" ? `₹${item.originalPrice.toLocaleString("en-IN")}` : item.originalPrice}
                                    </span>
                                    <span className="text-[10px] font-bold text-[#D32F2F] border border-[#D32F2F] px-1 rounded-sm">
                                        {typeof item.discountPercent === "number" ? `${item.discountPercent}% OFF` : item.discountPercent}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </Link>

            <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} defaultTab="login" />
        </>
    );
}
