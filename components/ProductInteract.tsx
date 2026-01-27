"use client";

import { useState } from "react";
import { ShoppingBag, Heart } from "lucide-react";
import { Product, ProductVariant } from "@/lib/products";

export default function ProductInteract({ product }: { product: Product }) {
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
        product.variants.length > 0 ? product.variants[0] : null
    );
    const [quantity, setQuantity] = useState(1);

    const currentPrice = selectedVariant ? selectedVariant.price : product.price;
    const currentOriginalPrice = selectedVariant ? selectedVariant.originalPrice : product.originalPrice;

    // Note: In a real app, this state would ideally lift up to control the main gallery images too. 
    // For now, this component controls the "Add to Cart" area and Price display.

    return (
        <div className="space-y-8">
            {/* Color Variants */}
            {product.variants.length > 0 && (
                <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#1A1A1A] block mb-3">
                        Color: <span className="text-gray-500 font-normal normal-case">{selectedVariant?.colorName}</span>
                    </span>
                    <div className="flex gap-3">
                        {product.variants.map((variant, idx) => (
                            <button
                                key={idx}
                                onClick={() => setSelectedVariant(variant)}
                                className={`w-8 h-8 rounded-full shadow-sm transition-all duration-300 relative ${selectedVariant?.colorName === variant.colorName ? 'scale-110 ring-1 ring-offset-2 ring-[#1A1A1A]' : 'hover:scale-105 border border-gray-100'}`}
                                style={{ backgroundColor: variant.colorCode }}
                                title={variant.colorName}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Actions */}
            <div className="flex flex-col gap-4">
                {/* Quantity & Add to Cart Row */}
                <div className="flex gap-4">
                    {/* Quantity */}
                    <div className="flex items-center border border-gray-200 rounded-sm h-12 w-32 justify-between px-4">
                        <button
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            className="text-gray-400 hover:text-[#1A1A1A] transition-colors"
                        >-</button>
                        <span className="font-medium text-[#1A1A1A]">{quantity}</span>
                        <button
                            onClick={() => setQuantity(quantity + 1)}
                            className="text-gray-400 hover:text-[#1A1A1A] transition-colors"
                        >+</button>
                    </div>

                    {/* Add to Cart */}
                    <button className="flex-1 bg-[#1A1A1A] text-white h-12 rounded-sm flex items-center justify-center gap-2 uppercase font-bold tracking-widest text-xs hover:bg-[#5C7A65] transition-colors shadow-xl shadow-[#1A1A1A]/10">
                        <ShoppingBag className="w-4 h-4" />
                        Add to Cart
                    </button>

                    {/* Wishlist */}
                    <button className="h-12 w-12 border border-gray-200 rounded-sm flex items-center justify-center text-[#1A1A1A] hover:text-red-500 hover:border-red-200 transition-colors">
                        <Heart className="w-5 h-5" />
                    </button>
                </div>

                <p className="text-xs text-center text-gray-400">
                    Free shipping on orders over ₹2000 • 30 Days Return
                </p>
            </div>
        </div>
    );
}
