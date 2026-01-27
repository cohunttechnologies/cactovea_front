import Link from "next/link";
import { useState } from "react";
import { ShoppingBag, Heart, Star, ChevronLeft, ChevronRight } from "lucide-react";

// Reuse the ProductCard logic from CategoryShowcase, but adapted for Grid
export default function ProductCard({ item }: { item: any }) {
    const [currentImageIdx, setCurrentImageIdx] = useState(0);
    const [isHovered, setIsHovered] = useState(false);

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
        <Link href={`/${item.id}`} className="block group cursor-pointer" onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
            <div className="relative aspect-[3/4] bg-[#F5F5F5] overflow-hidden mb-4 rounded-sm">
                <img
                    src={item.images[currentImageIdx]}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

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

                <div className={`absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-2 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
                    <button onClick={prevImage} className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-[#1A1A1A] flex items-center justify-center shadow-md backdrop-blur-sm hover:scale-110 transition-transform">
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button onClick={nextImage} className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-[#1A1A1A] flex items-center justify-center shadow-md backdrop-blur-sm hover:scale-110 transition-transform">
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>

                <div className={`absolute bottom-16 inset-x-0 flex justify-center gap-1.5 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
                    {item.images.map((_: any, idx: number) => (
                        <div key={idx} className={`w-1.5 h-1.5 rounded-full shadow-sm transition-colors ${idx === currentImageIdx ? 'bg-white' : 'bg-white/50'}`} />
                    ))}
                </div>

                <div className="absolute inset-x-0 bottom-4 flex justify-center gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0 z-20">
                    <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition-colors shadow-lg border border-gray-100">
                        <ShoppingBag className="w-4 h-4" />
                    </button>
                    <button className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-[#1A1A1A] hover:text-red-500 transition-colors shadow-lg border border-gray-100">
                        <Heart className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <div className="text-center group-hover:-translate-y-1 transition-transform duration-300">
                <h3 className="font-serif text-lg text-[#1A1A1A] mb-1">{item.name}</h3>
                <div className="flex flex-col items-center gap-1 mb-2">
                    <div className="flex items-center gap-2">
                        <span className={`text-sm font-medium ${item.originalPrice ? 'text-[#D32F2F]' : 'text-gray-900'}`}>{item.price}</span>
                        {item.originalPrice && (
                            <>
                                <span className="text-xs text-gray-400 line-through">{item.originalPrice}</span>
                                <span className="text-[10px] font-bold text-[#D32F2F] border border-[#D32F2F] px-1 rounded-sm">{item.discountPercent}</span>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </Link>
    );
}
