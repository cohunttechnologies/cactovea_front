"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, LayoutGrid, Tag, User } from "lucide-react";

const navItems = [
    { label: "Home",     href: "/",               icon: Home },
    { label: "Store",    href: "/collections/all", icon: ShoppingBag },
    { label: "Category", href: "/categories",      icon: LayoutGrid },
    { label: "Offers",   href: "/offers",          icon: Tag },
    { label: "Account",  href: "/account",         icon: User },
];

export default function BottomNav() {
    const pathname = usePathname();

    if (["/login", "/signup", "/checkout"].includes(pathname)) return null;

    return (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-100 shadow-[0_-1px_0_0_rgba(0,0,0,0.06)]">
            <div className="flex justify-around items-end px-2 pt-2 pb-2">
                {navItems.map(({ label, href, icon: Icon }) => {
                    const isActive = pathname === href ||
                        (href !== "/" && pathname.startsWith(href));

                    return (
                        <Link
                            key={label}
                            href={href}
                            className="flex flex-col items-center gap-0.5 flex-1 [-webkit-tap-highlight-color:transparent] active:opacity-70 transition-opacity"
                        >
                            {/* Pill highlight behind icon when active */}
                            <div className={`flex items-center justify-center w-12 h-7 rounded-full transition-all duration-200 ${isActive ? "bg-[#5C7A65]/15" : ""}`}>
                                <Icon
                                    className={`w-[1.15rem] h-[1.15rem] transition-colors duration-200 ${isActive ? "text-[#5C7A65]" : "text-gray-400"}`}
                                    strokeWidth={isActive ? 2.2 : 1.6}
                                />
                            </div>
                            <span className={`text-[10px] tracking-wide transition-colors duration-200 ${isActive ? "text-[#5C7A65] font-bold" : "text-gray-400 font-medium"}`}>
                                {label}
                            </span>
                        </Link>
                    );
                })}
            </div>
            {/* iOS safe area */}
            <div style={{ height: "env(safe-area-inset-bottom)" }} />
        </div>
    );
}
