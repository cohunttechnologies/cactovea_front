"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Product, ProductVariant } from "@/lib/products";
import { Star, Truck, ShieldCheck, Leaf, ShoppingBag, Heart, Check, ChevronDown, User, Share2, Loader2 } from "lucide-react";
import DeliveryInfo from "./DeliveryInfo";
import AuthModal from "@/components/AuthModal";
import Image from "next/image";
import ProductCard from "./ProductCard";
import { getAllProducts } from "@/lib/products";

function toThumbUrl(url: string) {
    if (!url) return "";
    // Replace existing transform or add thumbnail transform
    if (url.includes("/tr:")) {
        return url.replace(/\/tr:[^/]+\//, "/tr:w-100,h-100,fo-auto,q-80,f-webp/");
    }
    // Insert transform after imagekit base
    return url.replace("ik.imagekit.io/4flx7vh01i/", "ik.imagekit.io/4flx7vh01i/tr:w-100,h-100,fo-auto,q-80,f-webp/");
}

export default function ProductLayout({ product }: { product: Product }) {
    const { data: session } = useSession();
    const router = useRouter();
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
        product.variants.length > 0 ? product.variants[0] : null
    );
    const [currentImageIdx, setCurrentImageIdx] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [isInWishlist, setIsInWishlist] = useState(false);
    const [wishlistLoading, setWishlistLoading] = useState(false);
    const [addingToCart, setAddingToCart] = useState(false);
    const [addedToCart, setAddedToCart] = useState(false);
    const [buyingNow, setBuyingNow] = useState(false);
    const [isZooming, setIsZooming] = useState(false);
    const [lensPos, setLensPos] = useState({ x: 0, y: 0 });
    const [zoomBgPos, setZoomBgPos] = useState({ x: 0, y: 0 });
    const lensSize = 150; // lens square size in px

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        // Clamp lens position within image bounds
        const lx = Math.max(0, Math.min(x - lensSize / 2, rect.width - lensSize));
        const ly = Math.max(0, Math.min(y - lensSize / 2, rect.height - lensSize));
        setLensPos({ x: lx, y: ly });
        // Background position for zoom panel (ratio based)
        const zoomPanelSize = 500;
        const scaleX = zoomPanelSize / lensSize;
        const scaleY = zoomPanelSize / lensSize;
        setZoomBgPos({ x: lx * scaleX, y: ly * scaleY });
        setIsZooming(true);
    };

    const handleMouseLeave = () => {
        setIsZooming(false);
    };

    // Check wishlist status on mount
    useEffect(() => {
        if (session?.user) {
            fetch(`/api/wishlist?productId=${product.id}`)
                .then(r => r.json())
                .then(data => setIsInWishlist(data.inWishlist))
                .catch(() => {});
        }
    }, [session, product.id]);

    const toggleWishlist = useCallback(async () => {
        if (!session?.user) {
            setIsAuthOpen(true);
            return;
        }

        setWishlistLoading(true);
        try {
            if (isInWishlist) {
                await fetch(`/api/wishlist?productId=${product.id}`, { method: "DELETE" });
                setIsInWishlist(false);
            } else {
                await fetch("/api/wishlist", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ productId: product.id }),
                });
                setIsInWishlist(true);
            }
        } catch {}
        setWishlistLoading(false);
    }, [session, isInWishlist, product.id]);

    const addToCart = async () => {
        if (!session?.user) {
            setIsAuthOpen(true);
            return;
        }
        setAddingToCart(true);
        try {
            const res = await fetch("/api/cart", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    productId: product.id,
                    variantId: (selectedVariant as any)?.id || null,
                    quantity,
                }),
            });
            if (res.ok) {
                setAddedToCart(true);
                window.dispatchEvent(new Event("cart-updated"));
                setTimeout(() => setAddedToCart(false), 2000);
            }
        } catch {}
        setAddingToCart(false);
    };

    const buyNow = async () => {
        if (!session?.user) {
            setIsAuthOpen(true);
            return;
        }
        setBuyingNow(true);
        try {
            const res = await fetch("/api/cart", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    productId: product.id,
                    variantId: (selectedVariant as any)?.id || null,
                    quantity,
                }),
            });
            if (res.ok) {
                window.dispatchEvent(new Event("cart-updated"));
                router.push("/checkout");
                return;
            }
        } catch {}
        setBuyingNow(false);
    };

    // Derived State - filter out empty/invalid URLs
    const currentImages = (selectedVariant ? selectedVariant.images : product.images).filter((img: string) => img && !img.endsWith("/"));
    const currentVideoUrl = (selectedVariant as any)?.videoUrl || (product as any)?.videoUrl || null;
    const [showVideo, setShowVideo] = useState(false);
    const currentPrice = selectedVariant ? selectedVariant.price : product.price;
    const currentOriginalPrice = selectedVariant ? selectedVariant.originalPrice : product.originalPrice;
    const discountPercent = currentOriginalPrice
        ? Math.round(((currentOriginalPrice - currentPrice) / currentOriginalPrice) * 100)
        : null;

    return (
        <div className="w-full max-w-450 mx-auto px-4 py-4 bg-white min-h-screen font-sans">
            {/* Breadcrumb */}
            <div className="text-[12px] text-[#565959] mb-2 flex gap-1 px-2">
                <a href="/" className="hover:underline cursor-pointer">Home</a> <span>›</span>
                <a href="/collections/all" className="hover:underline cursor-pointer">Collections</a> <span>›</span>
                {(product as any).category?.name && (
                    <><a href={`/collections/${(product as any).category.slug}`} className="hover:underline cursor-pointer text-[#C7511F] font-bold">{(product as any).category.name}</a></>
                )}
            </div>

            {/* MOBILE HEADER (Visible only on < lg) */}
            <div className="lg:hidden px-4 mb-2">
                <div className="flex items-center gap-2 mb-1">
                    <span className="text-[12px] text-[#007185] font-bold tracking-wide">Cactovea</span>
                </div>
                <h1 className="text-[16px] font-medium text-[#0F1111] leading-[1.3] mb-1">
                    {product.name}
                </h1>
                {/* ratings/stars hidden for now
                <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center gap-1">
                        <span className="text-[13px] font-bold text-[#0F1111]">{product.rating}</span>
                        <div className="flex text-[#F4A41C]">
                            {[1, 2, 3, 4].map(i => <Star key={i} className="w-3.5 h-3.5 fill-current stroke-none" />)}
                            <Star className="w-3.5 h-3.5 fill-current stroke-none opacity-50" />
                        </div>
                        <ChevronDown className="w-3 h-3 text-[#565959]" />
                    </div>
                    <span className="text-[13px] text-[#007185]">1,069</span>
                </div>
                */}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">

                {/* 1. LEFT COLUMN: Image Gallery (Span 5: 1 for thumbs, 4 for main) */}
                {/* 1. LEFT COLUMN: Image Gallery (Span 5: 1 for thumbs, 4 for main) */}
                <div className="lg:col-span-5 relative lg:sticky lg:top-24 h-fit self-start">

                    {/* MOBILE CAROUSEL (< lg) */}
                    <div className="lg:hidden relative">
                        {/* Header Icons Overlay */}
                        <div className="absolute top-2 right-4 z-10 flex gap-4">
                            <span className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow-sm text-gray-600">
                                <Share2 className="w-5 h-5" />
                            </span>
                            <button onClick={toggleWishlist} className={`w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow-sm ${isInWishlist ? 'text-red-500' : 'text-gray-600'}`}>
                                <Heart className={`w-5 h-5 ${isInWishlist ? 'fill-current' : ''}`} />
                            </button>
                        </div>

                        {/* Discount Badge Overlay */}
                        {discountPercent !== null && discountPercent > 0 && (
                            <div className="absolute top-2 left-4 z-10 w-10 h-10 rounded-full bg-[#CC0C39] flex items-center justify-center text-white text-[10px] font-bold text-center leading-tight shadow-sm">
                                {discountPercent}%<br />off
                            </div>
                        )}

                        <div className="flex overflow-x-auto snap-x snap-mandatory gap-0 scrollbar-hide"
                            onScroll={(e) => {
                                const scrollLeft = e.currentTarget.scrollLeft;
                                const width = e.currentTarget.offsetWidth;
                                setCurrentImageIdx(Math.round(scrollLeft / width));
                            }}
                        >
                            {currentImages.map((img, idx) => (
                                <div key={idx} className="flex-none w-full snap-center aspect-4/5 bg-gray-50 flex items-center justify-center relative overflow-hidden">
                                    <img src={img} alt={`${product.name} ${idx}`} className="max-h-125 w-full object-contain" />
                                </div>
                            ))}
                        </div>

                        {/* Pagination Dots */}
                        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5 z-10">
                            {currentImages.map((_, idx) => (
                                <div
                                    key={idx}
                                    className={`w-1.5 h-1.5 rounded-full shadow-sm transition-all ${currentImageIdx === idx ? 'bg-[#007185] w-2' : 'bg-gray-300'}`}
                                />
                            ))}
                        </div>
                    </div>

                    {/* DESKTOP GALLERY (>= lg) */}
                    <div className="hidden lg:flex gap-4 pr-8">
                        {/* Vertical Thumbnails */}
                        <div className="flex flex-col gap-3 pt-2">
                            {currentImages.map((img, idx) => (
                                <button
                                    key={idx}
                                    onMouseEnter={() => { setCurrentImageIdx(idx); setShowVideo(false); }}
                                    onClick={() => { setCurrentImageIdx(idx); setShowVideo(false); }}
                                    className={`w-10 h-10 border rounded-[3px] overflow-hidden ${!showVideo && currentImageIdx === idx ? 'border-[#007185] ring-2 ring-[#007185] shadow-md' : 'border-[#888C8C] hover:border-[#1A1A1A]'}`}
                                >
                                    <img src={toThumbUrl(img)} alt="" className="w-full h-full object-contain p-0.5" />
                                </button>
                            ))}
                            {/* Video Thumbnail */}
                            {currentVideoUrl && (
                                <button
                                    onMouseEnter={() => setShowVideo(true)}
                                    onClick={() => setShowVideo(true)}
                                    className={`w-10 h-10 border rounded-[3px] overflow-hidden relative ${showVideo ? 'border-[#007185] ring-2 ring-[#007185] shadow-md' : 'border-[#888C8C] hover:border-[#1A1A1A]'}`}
                                >
                                    <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                                        <svg className="w-5 h-5 text-gray-600" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                                    </div>
                                </button>
                            )}
                        </div>

                        {/* Main Image / Video */}
                        {showVideo && currentVideoUrl ? (
                            <div className="flex-1 relative h-[500px] bg-black border border-gray-100 rounded-sm overflow-hidden flex items-center justify-center">
                                <video
                                    src={currentVideoUrl}
                                    controls
                                    autoPlay
                                    className="w-full h-full object-contain"
                                    crossOrigin="anonymous"
                                />
                            </div>
                        ) : (
                            <>
                                {/* Main Image with Amazon-style Zoom */}
                                <div
                                    className="flex-1 relative h-[500px] bg-white border border-gray-100 rounded-sm overflow-hidden cursor-crosshair"
                                    onMouseMove={handleMouseMove}
                                    onMouseLeave={handleMouseLeave}
                                >
                                    <img
                                        src={currentImages[currentImageIdx]}
                                        alt={product.name}
                                        className="w-full h-full object-contain"
                                    />
                                    {/* Lens overlay */}
                                    {isZooming && (
                                        <div
                                            className="absolute border-2 border-[#007185]/40 bg-[#007185]/10 pointer-events-none z-10"
                                            style={{
                                                width: lensSize,
                                                height: lensSize,
                                                left: lensPos.x,
                                                top: lensPos.y,
                                            }}
                                        />
                                    )}
                                </div>

                                {/* Zoom Panel (appears on right side of image on hover) */}
                                {isZooming && (
                                    <div
                                        className="absolute left-full ml-4 top-0 w-[500px] h-[500px] border border-gray-200 rounded-sm shadow-xl bg-white overflow-hidden z-50"
                                        style={{
                                            backgroundImage: `url(${currentImages[currentImageIdx]})`,
                                            backgroundSize: `${(500 / lensSize) * 100}%`,
                                            backgroundPosition: `-${zoomBgPos.x}px -${zoomBgPos.y}px`,
                                            backgroundRepeat: "no-repeat",
                                        }}
                                    />
                                )}
                            </>
                        )}
                    </div>
                </div>


                {/* 2. CENTER COLUMN: Product Details (Span 5) */}
                <div className="lg:col-span-12 lg:w-auto lg:flex-1 lg:col-start-6 lg:col-end-10 px-4">
                    <div className="border-b border-gray-200 pb-4 mb-4">
                        <h1 className="hidden lg:block text-[24px] font-medium text-[#0F1111] leading-[1.2] mb-1">
                            {product.name}
                        </h1>


                        {/* ratings/stars/bought hidden for now
                        <div className="hidden lg:flex items-center gap-4 mb-4">
                            <div className="flex items-center gap-1 group cursor-pointer">
                                <span className="text-sm font-bold text-[#0F1111] mr-1">{product.rating}</span>
                                <div className="flex text-[#F4A41C]">
                                    {[1, 2, 3, 4].map(i => <Star key={i} className="w-4 h-4 fill-current stroke-none" />)}
                                    <Star className="w-4 h-4 fill-current stroke-none opacity-50" />
                                </div>
                                <ChevronDown className="w-3 h-3 text-[#565959] group-hover:text-[#1A1A1A]" />
                            </div>
                            <span className="text-sm text-[#007185] hover:underline hover:text-[#C7511F] border-l border-gray-300 pl-4">1,069 ratings</span>
                        </div>
                        <div className="text-xs text-[#565959] mt-2 lg:mt-0">100+ bought in past month</div>
                        */}
                    </div>

                    {/* Price Block */}
                    <div className="space-y-1 mb-6">
                        <div className="flex items-start gap-3">
                            {discountPercent !== null && discountPercent > 0 && (
                                <span className="text-[#CC0C39] text-[28px] leading-[1.1] font-light">-{discountPercent}%</span>
                            )}
                            <span className="text-[28px] font-medium text-[#0F1111] leading-[1.1] flex items-start">
                                <span className="text-[14px] leading-none relative top-0.5 mr-px">₹</span>
                                {currentPrice.toLocaleString()}
                            </span>
                        </div>
                        {currentOriginalPrice && currentOriginalPrice > currentPrice && (
                            <div className="text-[13px] text-[#565959]">
                                M.R.P.: <span className="line-through">₹{currentOriginalPrice.toLocaleString()}</span>
                            </div>
                        )}
                        <p className="text-[14px] text-[#0F1111]">Inclusive of all taxes</p>
                    </div>

                    {/* Offers - temporarily hidden
                    <div className="border-t border-gray-200 py-4">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="w-5 h-5 rounded-full border border-[#B12704] flex items-center justify-center text-[#B12704] font-bold text-xs">%</span>
                            <span className="font-bold text-[#0F1111]">Offers</span>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="border border-gray-200 rounded-sm p-3 shadow-sm bg-white">
                                    <div className="font-bold text-[13px] text-[#0F1111] mb-1">Bank Offer</div>
                                    <div className="text-[13px] text-[#565959] line-clamp-2 mb-2">Upto ₹10,000.00 discount on select Credit Cards</div>
                                    <div className="text-[13px] text-[#007185] hover:underline font-medium cursor-pointer">3 offers &gt;</div>
                                </div>
                            ))}
                        </div>
                    </div>
                    */}

                    {/* Variant Selection */}
                    {product.variants.length > 0 && (
                        <div className="py-2 mb-6">
                            <span className="text-[14px] text-[#565959] block mb-2">
                                Colour: <span className="font-bold text-[#0F1111]">{selectedVariant?.colorName}</span>
                            </span>
                            <div className="flex gap-2.5">
                                {product.variants.map((variant, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => {
                                            setSelectedVariant(variant);
                                            setCurrentImageIdx(0);
                                        }}
                                        className={`w-11.25 h-11.25 rounded-full border p-0.5 focus:outline-none relative ${selectedVariant?.colorName === variant.colorName ? 'border-[#007185] ring-1 ring-[#007185]' : 'border-gray-300 hover:border-[#1A1A1A]'}`}
                                    >
                                        <div className="w-full h-full rounded-full border border-gray-200 overflow-hidden">
                                            <div className="w-full h-full" style={{ backgroundColor: variant.colorCode }}></div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Product Information - Responsible */}
                    <div className="py-4 border-t border-gray-200 mt-4">
                        <h3 className="font-bold text-[16px] mb-2 text-[#0F1111]">Product Information</h3>
                        <p className="text-[14px] text-[#565959] mb-3">What makes this product Responsible?</p>

                        <div className="flex gap-4">
                            <div className="border border-gray-300 rounded-sm p-4 flex flex-col items-center justify-center w-30 h-30 bg-white">
                                <div className="w-10 h-10 rounded-full bg-[#F2F4F8] flex items-center justify-center mb-3">
                                    <Leaf className="w-6 h-6 text-[#0F1111] stroke-[1.5]" />
                                </div>
                                <span className="text-[14px] text-[#0F1111]">Vegan</span>
                            </div>
                        </div>
                    </div>

                    {/* Features (Bullet Points) */}
                    <div className="pt-2">
                        <h3 className="font-bold text-[16px] mb-3 text-[#0F1111]">About this item</h3>
                        <ul className="list-disc pl-5 space-y-1 text-[14px] text-[#0F1111]">
                            <li><span className="font-bold">Premium Material:</span> 100% Vegan Cactus Leather sourced from organic farms in India.</li>
                            <li><span className="font-bold">Handcrafted Utility:</span> Spacious main compartment with dedicated laptop sleeve (fits up to 14").</li>
                            <li><span className="font-bold">Sustainable Fashion:</span> PETA-Approved Vegan certification, ensuring zero animal cruelty.</li>
                            <li><span className="font-bold">Durability:</span> Water-resistant finish and reinforced stitching for daily use.</li>
                            {product.features?.map((feat, i) => (
                                <li key={i}>{feat}</li>
                            ))}
                        </ul>
                    </div>
                </div>


                <div className="lg:col-span-12 lg:w-70 lg:col-start-10 mt-4 lg:mt-0 lg:ml-4">
                    <div className="border border-[#D5D9D9] rounded-lg p-3.5 lg:sticky lg:top-24 bg-white">
                        <div className="text-[28px] font-medium text-[#0F1111] mb-2 leading-none">
                            <sup className="text-[13px] relative -top-1.5 mr-px">₹</sup>
                            {currentPrice.toLocaleString()}
                        </div>
                        <DeliveryInfo />

                        <div className="text-[18px] text-[#007600] font-medium mb-4">In Stock</div>

                        <div className="mb-3">
                            <label className="text-[12px] font-bold text-[#0F1111] block mb-1">Quantity:</label>
                            <div className="relative">
                                <select
                                    className="w-full appearance-none border border-[#D5D9D9] rounded-[7px] py-1.5 pl-3 pr-8 text-[13px] bg-[#F0F2F2] hover:bg-[#E3E6E6] focus:border-[#007185] focus:ring-[3px] focus:ring-[#C8F3FA] focus:outline-none transition-all cursor-pointer shadow-[0_2px_5px_rgba(15,17,17,0.15)]"
                                    value={quantity}
                                    onChange={(e) => setQuantity(Number(e.target.value))}
                                >
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => <option key={n} value={n}>{n}</option>)}
                                </select>
                                <ChevronDown className="absolute right-2 top-2.5 w-3 h-3 text-[#565959] pointer-events-none" />
                            </div>
                        </div>

                        <button
                            onClick={addToCart}
                            disabled={addingToCart || addedToCart}
                            className="w-full bg-[#1A1A1A] hover:bg-[#333] text-white h-7.25 rounded-full text-[13px] font-normal shadow-sm border-none mb-2.5 transition-colors focus:ring-2 focus:ring-[#1A1A1A] focus:ring-offset-1 disabled:opacity-70 flex items-center justify-center gap-1.5"
                        >
                            {addingToCart ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : addedToCart ? (
                                <><Check className="w-3.5 h-3.5 text-green-700" /> Added</>
                            ) : (
                                "Add to Cart"
                            )}
                        </button>

                        <button
                            onClick={buyNow}
                            disabled={buyingNow}
                            className="w-full bg-[#7C9082] hover:bg-[#6A7D70] text-white h-7.25 rounded-full text-[13px] font-normal shadow-sm border-none mb-4 transition-colors focus:ring-2 focus:ring-[#7C9082] focus:ring-offset-1 disabled:opacity-70 flex items-center justify-center gap-1.5"
                        >
                            {buyingNow ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                                "Buy Now"
                            )}
                        </button>

                        <div className="flex items-center gap-2 text-[13px] text-[#007185] mb-4 cursor-pointer hover:underline">
                            <ShieldCheck className="w-3.5 h-3.5 text-gray-400" />
                            <span>Secure transaction</span>
                        </div>

                        {/* Add gift options - temporarily hidden
                        <div className="mt-2 flex items-center gap-2">
                            <input type="checkbox" className="w-3.5 h-3.5 border-gray-300 rounded text-[#E47911] focus:ring-[#E47911]" />
                            <span className="text-[13px] text-[#0F1111]">Add gift options</span>
                        </div>
                        */}

                        <div className="border-t border-[#D5D9D9] mt-4 pt-4">
                            <button
                                onClick={toggleWishlist}
                                disabled={wishlistLoading}
                                className={`w-full text-left text-[13px] hover:bg-[#F7FAFA] px-2 py-1 rounded border shadow-sm bg-white flex items-center gap-2 ${isInWishlist ? 'text-red-500 border-red-200' : 'text-[#0F1111] border-[#D5D9D9]'}`}
                            >
                                {wishlistLoading ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                    <Heart className={`w-3.5 h-3.5 ${isInWishlist ? 'fill-current' : ''}`} />
                                )}
                                {isInWishlist ? "Added to Wish List" : "Add to Wish List"}
                            </button>
                        </div>
                    </div>
                </div>

            </div>

            {/* PRODUCT DESCRIPTION */}
            <div className="mt-12 border-t border-gray-200 pt-8">
                <h2 className="text-2xl font-serif text-[#1A1A1A] mb-4">Product Description</h2>
                <div
                    className="text-[#565959] text-base leading-relaxed max-w-4xl prose prose-p:mb-4 prose-strong:text-[#1A1A1A]"
                    dangerouslySetInnerHTML={{ __html: product.description || "<p>Experience the perfect blend of style and sustainability with our premium Cactus Leather collection.</p>" }}
                />
            </div>

            {/* RELATED PRODUCTS - temporarily hidden
            <div className="mt-12 border-t border-gray-200 pt-8 mb-12">
                <h2 className="text-2xl font-serif text-[#1A1A1A] mb-6">Related Products</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {getAllProducts()
                        .filter(p => p.id !== product.id)
                        .slice(0, 4)
                        .map(related => (
                            <ProductCard key={related.id} item={related} />
                        ))}
                </div>
            </div>
            */}

            {/* CUSTOMER REVIEWS - temporarily hidden
            <div className="mt-12 border-t border-gray-200 pt-8 mb-12">
                <h2 className="text-2xl font-serif text-[#1A1A1A] mb-6">Customer reviews</h2>
            </div>
            */}
            <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} defaultTab="login" />
        </div >
    );
}
