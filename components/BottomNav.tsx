"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, LayoutGrid, Tag, User } from "lucide-react";

export default function BottomNav() {
    const pathname = usePathname();

    // Hide on login/signup/checkout
    if (["/login", "/signup", "/checkout"].includes(pathname)) {
        return null;
    }

    const navItems = [
        { label: "Home", href: "/", icon: Home },
        { label: "Store", href: "/collections/all", icon: ShoppingBag },
        { label: "Category", href: "/categories", icon: LayoutGrid }, // Or Grid
        { label: "Offers", href: "/offers", icon: Tag },
        { label: "Account", href: "/account", icon: User },
    ];

    return (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 pt-2 px-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <div className="flex justify-between items-center pb-2">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            className={`flex flex-col items-center gap-1 min-w-[50px] transition-colors ${isActive ? "text-[#1A1A1A]" : "text-gray-400 hover:text-gray-600"
                                }`}
                        >
                            <item.icon className={`w-6 h-6 ${isActive ? "fill-current" : "stroke-current"}`} strokeWidth={isActive ? 0 : 2} />
                            <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
                        </Link>
                    );
                })}
            </div>
            {/* Safe area spacer */}
            <div className="h-[env(safe-area-inset-bottom)] min-h-[env(safe-area-inset-bottom)]"></div>
        </div>
    );
}
