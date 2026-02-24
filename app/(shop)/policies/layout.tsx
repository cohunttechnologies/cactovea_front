"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, RefreshCcw, Truck, FileText } from "lucide-react";

const NAV_LINKS = [
  { href: "/policies/privacy",  label: "Privacy Policy",            icon: Shield    },
  { href: "/policies/terms",    label: "Terms & Conditions",        icon: FileText  },
  { href: "/policies/shipping", label: "Shipping & Delivery",       icon: Truck     },
  { href: "/policies/returns",  label: "Returns, Refunds & Cancel", icon: RefreshCcw },
];

export default function PoliciesLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="bg-[#FAFAFA] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-10 md:py-14">
        <div className="flex flex-col md:flex-row gap-8">

          {/* Sidebar */}
          <aside className="md:w-60 shrink-0">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-3 px-1">Policies</p>
            <nav className="flex flex-row md:flex-col gap-1 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
              {NAV_LINKS.map(({ href, label, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap md:whitespace-normal
                      ${active
                        ? "bg-white border border-gray-200 text-[#1A1A1A] shadow-sm"
                        : "text-gray-500 hover:text-[#1A1A1A] hover:bg-white/60"
                      }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? "text-[#5C7A65]" : "text-gray-400"}`} />
                    {label}
                  </Link>
                );
              })}
            </nav>
          </aside>

          {/* Content */}
          <main className="flex-1 min-w-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-10">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
