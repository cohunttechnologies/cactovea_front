"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Minus, Plus, ShoppingBag, ArrowRight, Loader2,
  Trash2, Heart, Share2, X, Mail, Copy, Check,
} from "lucide-react";

type CartItem = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    basePrice: string;
    originalPrice: string | null;
    images: { url: string }[];
  };
  variant: {
    id: string;
    colorName: string;
    colorCode: string | null;
    price: string | null;
    originalPrice: string | null;
    images: { url: string }[];
  } | null;
};

function formatPrice(n: number) {
  return `\u20B9${n.toLocaleString("en-IN")}`;
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [shareItem, setShareItem] = useState<CartItem | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const res = await fetch("/api/cart");
      const data = await res.json();
      setItems(data.items || []);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  };

  const getPrice = (item: CartItem) => Number(item.variant?.price || item.product.basePrice);
  const getOriginalPrice = (item: CartItem) => {
    const op = item.variant?.originalPrice || item.product.originalPrice;
    return op ? Number(op) : null;
  };
  const getImage = (item: CartItem) => item.variant?.images?.[0]?.url || item.product.images?.[0]?.url || "";

  const subtotal = items.reduce((acc, item) => acc + getPrice(item) * item.quantity, 0);
  const totalOriginal = items.reduce((acc, item) => {
    const op = getOriginalPrice(item);
    return acc + (op || getPrice(item)) * item.quantity;
  }, 0);
  const savings = totalOriginal - subtotal;
  const shipping = subtotal >= 2499 ? 0 : 99;
  const total = subtotal + shipping;

  const updateQuantity = async (itemId: string, newQty: number) => {
    if (newQty < 1) return;
    setUpdating(itemId);
    setItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, quantity: newQty } : i)));
    try {
      await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, quantity: newQty }),
      });
      window.dispatchEvent(new Event("cart-updated"));
    } catch {
      fetchCart();
    } finally {
      setUpdating(null);
    }
  };

  const removeItem = async (itemId: string) => {
    setUpdating(itemId);
    setItems((prev) => prev.filter((i) => i.id !== itemId));
    try {
      await fetch(`/api/cart?itemId=${itemId}`, { method: "DELETE" });
      window.dispatchEvent(new Event("cart-updated"));
    } catch {
      fetchCart();
    } finally {
      setUpdating(null);
    }
  };

  const saveForLater = async (item: CartItem) => {
    setUpdating(item.id);
    try {
      // Add to wishlist
      await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: item.product.id }),
      });
      // Remove from cart
      await fetch(`/api/cart?itemId=${item.id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      window.dispatchEvent(new Event("cart-updated"));
    } catch {
      fetchCart();
    } finally {
      setUpdating(null);
    }
  };

  const getProductUrl = (item: CartItem) => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/${item.product.slug}`;
    }
    return `/${item.product.slug}`;
  };

  const handleCopyLink = (item: CartItem) => {
    navigator.clipboard.writeText(getProductUrl(item));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="bg-[#FAFAFA] min-h-[70vh]">
      <div className="container mx-auto max-w-6xl px-4 py-6 md:py-10">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-serif font-medium text-[#1A1A1A]">Shopping Bag</h1>
          <p className="text-sm text-gray-400 mt-1">
            {items.length} {items.length === 1 ? "item" : "items"}
          </p>
        </div>

        {items.length > 0 ? (
          <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-3">
              <AnimatePresence mode="popLayout">
                {items.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -80 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white rounded-xl p-3.5 md:p-4 shadow-sm"
                  >
                    <div className="flex gap-3.5">
                      {/* Product Image */}
                      <Link href={`/${item.product.slug}`} className="shrink-0">
                        <div className="w-20 h-24 md:w-[88px] md:h-[104px] rounded-lg overflow-hidden bg-gray-100">
                          {getImage(item) && (
                            <img
                              src={getImage(item)}
                              alt={item.product.name}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                      </Link>

                      {/* Content */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <Link
                            href={`/${item.product.slug}`}
                            className="text-sm font-medium text-[#1A1A1A] hover:text-[#5C7A65] transition-colors line-clamp-2 leading-snug"
                          >
                            {item.product.name}
                          </Link>

                          {item.variant && (
                            <div className="flex items-center gap-1.5 mt-1">
                              {item.variant.colorCode && (
                                <span
                                  className="w-3 h-3 rounded-full border border-gray-200"
                                  style={{ backgroundColor: item.variant.colorCode }}
                                />
                              )}
                              <span className="text-xs text-gray-400">{item.variant.colorName}</span>
                            </div>
                          )}

                          {/* Unit Price */}
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-sm font-semibold text-[#1A1A1A]">
                              {formatPrice(getPrice(item))}
                            </span>
                            {getOriginalPrice(item) && getOriginalPrice(item)! > getPrice(item) && (
                              <span className="text-[11px] text-gray-400 line-through">
                                {formatPrice(getOriginalPrice(item)!)}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between mt-2.5">
                          {/* Quantity */}
                          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1 || updating === item.id}
                              className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 transition-colors disabled:opacity-30"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 h-7 flex items-center justify-center text-xs font-semibold border-x border-gray-200">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              disabled={updating === item.id}
                              className="w-7 h-7 flex items-center justify-center hover:bg-gray-50 transition-colors disabled:opacity-30"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => removeItem(item.id)}
                              disabled={updating === item.id}
                              className="flex items-center gap-1 text-[10px] font-medium text-gray-400 hover:text-red-500 transition-colors px-1.5 py-1 rounded"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span className="hidden sm:inline">Delete</span>
                            </button>
                            <span className="text-gray-200">|</span>
                            <button
                              onClick={() => saveForLater(item)}
                              disabled={updating === item.id}
                              className="flex items-center gap-1 text-[10px] font-medium text-gray-400 hover:text-[#7C9082] transition-colors px-1.5 py-1 rounded"
                            >
                              <Heart className="w-3 h-3" />
                              <span className="hidden sm:inline">Save for Later</span>
                            </button>
                            <span className="text-gray-200">|</span>
                            <button
                              onClick={() => { setShareItem(item); setCopied(false); }}
                              className="flex items-center gap-1 text-[10px] font-medium text-gray-400 hover:text-[#1A1A1A] transition-colors px-1.5 py-1 rounded"
                            >
                              <Share2 className="w-3 h-3" />
                              <span className="hidden sm:inline">Share</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Continue Shopping */}
              <Link
                href="/collections/all"
                className="inline-block text-xs text-gray-400 hover:text-[#5C7A65] transition-colors mt-2 hover:underline"
              >
                Continue shopping
              </Link>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl p-5 shadow-sm sticky top-24">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1A] mb-4">
                  Order Summary
                </h3>

                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">
                      Subtotal ({items.reduce((a, i) => a + i.quantity, 0)} items)
                    </span>
                    <span className="font-medium">{formatPrice(subtotal)}</span>
                  </div>
                  {savings > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-{formatPrice(savings)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-500">Shipping</span>
                    <span className={shipping === 0 ? "text-green-600 font-medium" : "font-medium"}>
                      {shipping === 0 ? "Free" : formatPrice(shipping)}
                    </span>
                  </div>
                  {shipping > 0 && (
                    <p className="text-[10px] text-gray-400">
                      Free shipping on orders above {formatPrice(2499)}
                    </p>
                  )}
                </div>

                <div className="border-t border-gray-100 mt-4 pt-4">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-[#1A1A1A]">Total</span>
                    <span className="text-lg font-bold text-[#1A1A1A]">{formatPrice(total)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="mt-5 w-full flex items-center justify-center gap-2 bg-[#1A1A1A] text-white py-3 rounded-xl text-sm font-bold hover:bg-[#333] transition-colors"
                >
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <p className="text-center mt-3 text-[10px] text-gray-400">
                  Secure Checkout &bull; Free Returns
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-20">
            <ShoppingBag className="w-14 h-14 text-gray-200 mx-auto mb-4" />
            <h2 className="text-xl font-serif text-[#1A1A1A] mb-2">Your bag is empty</h2>
            <p className="text-sm text-gray-500 mb-6">Looks like you haven&apos;t added anything yet.</p>
            <Link
              href="/collections/all"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A1A1A] text-white rounded-full text-sm font-medium hover:bg-gray-800 transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        )}
      </div>

      {/* Share Modal */}
      <AnimatePresence>
        {shareItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-200 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm"
            onClick={() => setShareItem(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-base font-semibold text-[#1A1A1A]">Share this product</h3>
                <button onClick={() => setShareItem(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Share Icons */}
              <div className="flex items-center justify-center gap-5 mb-6">
                <a
                  href={`mailto:?subject=Check out ${shareItem.product.name}&body=I found this amazing product: ${getProductUrl(shareItem)}`}
                  className="flex flex-col items-center gap-1.5 group"
                >
                  <div className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center group-hover:border-[#1A1A1A] transition-colors">
                    <Mail className="w-5 h-5 text-gray-600" />
                  </div>
                  <span className="text-[10px] text-gray-500">Email</span>
                </a>
                <a
                  href={`https://www.instagram.com/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 group"
                >
                  <div className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center group-hover:border-[#E4405F] transition-colors">
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="#E4405F">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                    </svg>
                  </div>
                  <span className="text-[10px] text-gray-500">Instagram</span>
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(getProductUrl(shareItem))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 group"
                >
                  <div className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center group-hover:border-[#1877F2] transition-colors">
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="#1877F2">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                  </div>
                  <span className="text-[10px] text-gray-500">Facebook</span>
                </a>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Check out ${shareItem.product.name}: ${getProductUrl(shareItem)}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 group"
                >
                  <div className="w-12 h-12 rounded-full border border-gray-200 flex items-center justify-center group-hover:border-[#25D366] transition-colors">
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="#25D366">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                  </div>
                  <span className="text-[10px] text-gray-500">WhatsApp</span>
                </a>
              </div>

              {/* Copy Link */}
              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                <div className="flex-1 px-3 py-2.5 text-xs text-gray-500 truncate">
                  {getProductUrl(shareItem)}
                </div>
                <button
                  onClick={() => handleCopyLink(shareItem)}
                  className="shrink-0 px-4 py-2.5 border-l border-gray-200 text-xs font-semibold text-[#1A1A1A] hover:bg-gray-50 transition-colors flex items-center gap-1.5"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-green-600" />
                      <span className="text-green-600">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Link
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
