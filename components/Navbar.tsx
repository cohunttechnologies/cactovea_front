"use client";

import Link from "next/link";
import { ShoppingBag, Menu, User, Heart, X, Home, Globe, ChevronDown, Package, Tag, CircleHelp, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import AuthModal from "@/components/AuthModal";

export default function Navbar({ hideCart }: { hideCart?: boolean } = {}) {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [isAuthOpen, setIsAuthOpen] = useState(false);
    const [authTab, setAuthTab] = useState<"login" | "signup">("login");
    const [cartCount, setCartCount] = useState(0);
    const { data: session } = useSession();
    const router = useRouter();
    const searchParams = useSearchParams();

    // Handle Scroll Effect
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        if (searchParams.get("auth") === "login") {
            setAuthTab("login");
            setIsAuthOpen(true);
        }
    }, [searchParams]);

    // Fetch cart count
    const refreshCartCount = () => {
        fetch("/api/cart")
            .then((r) => r.json())
            .then((data) => {
                const items: { quantity: number }[] = data.items || [];
                setCartCount(items.reduce((sum, i) => sum + i.quantity, 0));
            })
            .catch(() => {});
    };

    useEffect(() => {
        refreshCartCount();
    }, [session]);

    useEffect(() => {
        window.addEventListener("cart-updated", refreshCartCount);
        return () => window.removeEventListener("cart-updated", refreshCartCount);
    }, []);

    const handleAccountClick = (e: React.MouseEvent) => {
        if (session?.user) return;
        e.preventDefault();
        setAuthTab("login");
        setIsAuthOpen(true);
    };

    return (
        <>
            {/* 1. ANNOUNCEMENT BAR */}
            {/* 1. ANNOUNCEMENT BAR */}
            <div className="bg-[#1A1A1A] text-white px-4 py-2 flex justify-between items-center relative z-60">
                {/* Invisible spacer to center the text */}
                <div className="w-32 hidden md:block"></div>

                <div className="text-[10px] md:text-xs font-bold tracking-widest text-center uppercase flex-1">
                    Free Shipping on all orders above ₹2499 | Sustainable Luxury
                </div>

                {/* <div className="w-32 flex justify-end">
                    <div className="flex items-center bg-white rounded-sm px-2 py-0.5 cursor-pointer hover:bg-gray-100 transition-colors group shadow-sm">
                        <Globe className="w-3 h-3 text-[#1A1A1A] mr-1" />
                        <select className="bg-transparent text-[#1A1A1A] text-[10px] font-bold border-none outline-none cursor-pointer uppercase appearance-none pr-1">
                            <option value="INR">INR</option>
                            <option value="USD">USD</option>
                            <option value="EUR">EUR</option>
                            <option value="GBP">GBP</option>
                            <option value="AED">AED</option>
                        </select>
                        <ChevronDown className="w-3 h-3 text-[#1A1A1A]" />
                    </div>
                </div> */}
            </div>

            {/* 2. MAIN NAVIGATION */}
            <nav className={`sticky top-0 z-100 w-full bg-white ${scrolled ? 'shadow-sm' : ''}`}>
                <div className="container mx-auto px-4 md:px-8 h-15 md:h-auto md:py-4 flex items-center">
                    <div className="relative flex items-center justify-between w-full">

                        {/* LEFT: DESKTOP MENU & MOBILE HAMBURGER */}
                        <div className="flex items-center gap-4">
                            <button
                                className="md:hidden flex items-center justify-center w-9 h-9 rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors [-webkit-tap-highlight-color:transparent] -ml-1"
                                onClick={() => setIsOpen(true)}
                            >
                                <Menu className="h-5 w-5 text-[#1A1A1A]" />
                            </button>

                            <div className="hidden md:flex gap-8 text-xs font-bold tracking-widest uppercase text-[#1A1A1A]">
                                <Link href="/" className="hover:text-[#5C7A65] transition-colors"><Home className="w-4 h-4" /></Link>
                                {/* <Link href="/collections/all" className="hover:text-[#5C7A65] transition-colors whitespace-nowrap">Shop All</Link>
                                <Link href="/collections/office" className="hover:text-[#5C7A65] transition-colors">Office</Link> */}
                                <Link href="/corporate" className="hover:text-[#5C7A65] transition-colors">Corporate</Link>
                                <Link href="/journal" className="hover:text-[#5C7A65] transition-colors">Journal</Link>
                            </div>
                        </div>

                        {/* CENTER: LOGO */}
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                            <Link href="/">
                                <img src="/logo.png" alt="Cactovea" className="h-8 md:h-12 w-auto object-contain" />
                            </Link>
                        </div>

                        {/* RIGHT: ICONS */}
                        <div className="flex items-center gap-0.5 md:gap-2 text-[#1A1A1A]">
                            {/* <img src="/peta-vegan-logo.png" alt="PETA" className="hidden md:block h-10 w-auto object-contain mr-2" /> */}

                            {/* Account — desktop only */}
                            <Link
                                href="/account"
                                onClick={handleAccountClick}
                                className="hidden md:flex items-center justify-center w-9 h-9 rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors [-webkit-tap-highlight-color:transparent]"
                            >
                                {session?.user ? (
                                    <div className="w-6 h-6 rounded-full bg-[#7C9082] flex items-center justify-center text-white text-[11px] font-bold leading-none">
                                        {(session.user.name?.charAt(0) || session.user.email?.charAt(0) || "U").toUpperCase()}
                                    </div>
                                ) : (
                                    <User className="w-5 h-5" />
                                )}
                            </Link>

                            {/* Wishlist */}
                            <Link
                                href="/account?tab=wishlist"
                                onClick={handleAccountClick}
                                className="group flex items-center justify-center w-9 h-9 rounded-full hover:bg-rose-50 active:bg-rose-100 transition-colors [-webkit-tap-highlight-color:transparent]"
                            >
                                <Heart className="w-5 h-5 transition-colors group-hover:text-rose-500 group-active:text-rose-600" />
                            </Link>

                            {/* Cart */}
                            {!hideCart && (
                                <Link
                                    href="/cart"
                                    className="group relative flex items-center justify-center w-9 h-9 rounded-full hover:bg-[#5C7A65]/10 active:bg-[#5C7A65]/20 transition-colors [-webkit-tap-highlight-color:transparent]"
                                >
                                    <ShoppingBag className="w-5 h-5 transition-colors group-hover:text-[#5C7A65] group-active:text-[#5C7A65]" />
                                    {cartCount > 0 && (
                                        <span className="absolute top-0.5 right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#5C7A65] text-[9px] text-white font-bold pointer-events-none">
                                            {cartCount > 9 ? "9+" : cartCount}
                                        </span>
                                    )}
                                </Link>
                            )}
                        </div>

                    </div>
                </div>
            </nav>

            {/* 3. MOBILE MENU OVERLAY */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 z-140 bg-black/60 backdrop-blur-sm md:hidden"
                        />

                        {/* Side Drawer */}
                        <motion.div
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ type: "tween", duration: 0.3 }}
                            className="fixed top-0 left-0 bottom-0 z-150 w-[85%] max-w-85 bg-white flex flex-col md:hidden overflow-y-auto"
                        >
                            {/* Drawer Header */}
                            <div className="bg-[#232F3E] text-white p-4 pt-12 flex items-center gap-3">
                                <div className="bg-white/10 p-1 rounded-full">
                                    <User className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[18px] font-bold leading-tight">Hello, Sign in</span>
                                    <span className="text-[12px] text-gray-300">My Account & Orders</span>
                                </div>
                                <button onClick={() => setIsOpen(false)} className="ml-auto text-white">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Drawer Content */}
                            <div className="flex flex-col py-2">
                                <Link
                                    href="/account"
                                    onClick={(event) => {
                                        if (!session?.user) {
                                            event.preventDefault();
                                            setIsOpen(false);
                                            setAuthTab("login");
                                            setIsAuthOpen(true);
                                            return;
                                        }
                                        setIsOpen(false);
                                    }}
                                    className="px-5 py-4 text-[15px] text-[#1A1A1A] font-medium flex items-center gap-4 bg-white hover:bg-gray-50 border-b border-gray-100"
                                >
                                    <Package className="w-5 h-5 text-gray-500" />
                                    Orders
                                </Link>
                                <Link
                                    href="/account?tab=wishlist"
                                    onClick={(event) => {
                                        if (!session?.user) {
                                            event.preventDefault();
                                            setIsOpen(false);
                                            setAuthTab("login");
                                            setIsAuthOpen(true);
                                            return;
                                        }
                                        setIsOpen(false);
                                    }}
                                    className="px-5 py-4 text-[15px] text-[#1A1A1A] font-medium flex items-center gap-4 bg-white hover:bg-gray-50 border-b border-gray-100"
                                >
                                    <Heart className="w-5 h-5 text-gray-500" />
                                    Wishlist
                                </Link>
                                <Link
                                    href="/offers"
                                    onClick={() => setIsOpen(false)}
                                    className="px-5 py-4 text-[15px] text-[#1A1A1A] font-medium flex items-center gap-4 bg-white hover:bg-gray-50 border-b border-gray-100"
                                >
                                    <Tag className="w-5 h-5 text-gray-500" />
                                    Coupons & Offers
                                </Link>
                                <Link
                                    href="/pages/contact"
                                    onClick={() => setIsOpen(false)}
                                    className="px-5 py-4 text-[15px] text-[#1A1A1A] font-medium flex items-center gap-4 bg-white hover:bg-gray-50 border-b border-gray-100"
                                >
                                    <CircleHelp className="w-5 h-5 text-gray-500" />
                                    Help Center
                                </Link>
                                <Link
                                    href="/account"
                                    onClick={(event) => {
                                        if (!session?.user) {
                                            event.preventDefault();
                                            setIsOpen(false);
                                            setAuthTab("login");
                                            setIsAuthOpen(true);
                                            return;
                                        }
                                        setIsOpen(false);
                                    }}
                                    className="px-5 py-4 text-[15px] text-[#1A1A1A] font-medium flex items-center gap-4 bg-white hover:bg-gray-50 border-b border-gray-100"
                                >
                                    <User className="w-5 h-5 text-gray-500" />
                                    Profile
                                </Link>
                                <button
                                    onClick={() => {
                                        setIsOpen(false);
                                        // Handle logout
                                    }}
                                    className="px-5 py-4 text-[15px] text-red-500 font-medium flex items-center gap-4 bg-white hover:bg-gray-50"
                                >
                                    <LogOut className="w-5 h-5" />
                                    Logout
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            <AuthModal
                isOpen={isAuthOpen}
                onClose={() => {
                    setIsAuthOpen(false);
                    if (searchParams.get("auth") === "login") {
                        router.replace("/");
                    }
                }}
                defaultTab={authTab}
            />
        </>
    );
}
