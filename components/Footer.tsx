import Link from "next/link";
import { Instagram, Youtube, Facebook } from "lucide-react";
import NewsletterForm from "@/components/NewsletterForm";

const socialLinks = [
    { icon: Instagram, href: "https://instagram.com/cactovea", label: "Instagram" },
    { icon: Facebook,  href: "https://facebook.com/cactovea",  label: "Facebook"  },
    { icon: Youtube,   href: "https://youtube.com/cactovea",   label: "YouTube"   },
];

const shopLinks = [
    { label: "New Arrivals",  href: "/collections/new-arrivals" },
    { label: "Office & Work", href: "/collections/office"       },
    { label: "Weekend Vibes", href: "/collections/weekend"      },
    { label: "Accessories",   href: "/collections/accessories"  },
];

const companyLinks = [
    { label: "Our Story",         href: "/pages/about"            },
    { label: "Sustainability",    href: "/pages/sustainability"    },
    { label: "Corporate Gifting", href: "/pages/corporate-gifting"},
    { label: "Journal / Blog",    href: "/pages/blogs"            },
    { label: "Contact Us",        href: "/pages/contact"          },
];

const policyLinks = [
    { label: "Privacy Policy",   href: "/policies/privacy"  },
    { label: "Terms & Conditions", href: "/policies/terms"  },
    { label: "Returns & Refunds",  href: "/policies/returns"},
    { label: "Shipping Policy",  href: "/policies/shipping" },
];

export default function Footer() {
    return (
        <footer className="bg-secondary/40 text-foreground border-t">

            {/* ── MOBILE LAYOUT ── */}
            <div className="md:hidden px-5 pt-10 pb-28 space-y-8">

                {/* Brand block */}
                <div className="flex flex-col items-center text-center gap-3">
                    <h2 className="text-2xl font-serif font-bold tracking-tighter">
                        <span className="text-primary">CACTO</span>VEA
                    </h2>
                    <p className="text-xs text-muted-foreground leading-relaxed max-w-[220px]">
                        100% Vegan · Sustainable · Cruelty-free<br />Cactus Leather from India
                    </p>
                    {/* Social icons */}
                    <div className="flex items-center gap-3 mt-1">
                        {socialLinks.map(({ icon: Icon, href, label }) => (
                            <Link
                                key={label}
                                href={href}
                                aria-label={label}
                                className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                            >
                                <Icon className="w-4 h-4" />
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Links — 2-col grid */}
                <div className="grid grid-cols-2 gap-6 pt-6 border-t border-border">
                    <div>
                        <h3 className="text-[11px] font-bold uppercase tracking-widest text-foreground mb-3">Shop</h3>
                        <ul className="space-y-2.5">
                            {shopLinks.map(({ label, href }) => (
                                <li key={label}>
                                    <Link href={href} className="text-[13px] text-muted-foreground hover:text-primary transition-colors">
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h3 className="text-[11px] font-bold uppercase tracking-widest text-foreground mb-3">Company</h3>
                        <ul className="space-y-2.5">
                            {companyLinks.map(({ label, href }) => (
                                <li key={label}>
                                    <Link href={href} className="text-[13px] text-muted-foreground hover:text-primary transition-colors">
                                        {label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Newsletter */}
                <div className="pt-6 border-t border-border">
                    <h3 className="text-[11px] font-bold uppercase tracking-widest text-foreground mb-1">Stay in Touch</h3>
                    <p className="text-xs text-muted-foreground mb-3">
                        Exclusive deals &amp; new arrivals, straight to you.
                    </p>
                    <NewsletterForm variant="mobile" />
                </div>

                {/* Bottom bar */}
                <div className="pt-6 border-t border-border text-center space-y-3">
                    <p className="text-[11px] text-muted-foreground">
                        © {new Date().getFullYear()} Cactovea. All rights reserved.
                    </p>
                    <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5">
                        {policyLinks.map(({ label, href }) => (
                            <Link key={label} href={href} className="text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                                {label}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── DESKTOP LAYOUT ── */}
            <div className="hidden md:block pt-16 pb-8">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-4 gap-12 mb-12">

                        {/* Brand */}
                        <div className="space-y-4">
                            <h2 className="text-2xl font-serif font-bold tracking-tighter">
                                <span className="text-primary">CACTO</span>VEA
                            </h2>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Redefining luxury with the power of nature. 100% Vegan, Sustainable, and Cruelty-free Cactus Leather from India.
                            </p>
                            <div className="flex items-center gap-3 pt-1">
                                {socialLinks.map(({ icon: Icon, href, label }) => (
                                    <Link key={label} href={href} aria-label={label}
                                        className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors">
                                        <Icon className="w-4 h-4" />
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Shop */}
                        <div className="space-y-4">
                            <h3 className="font-semibold tracking-wide text-sm">SHOP</h3>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                {shopLinks.map(({ label, href }) => (
                                    <li key={label}><Link href={href} className="hover:text-primary transition-colors">{label}</Link></li>
                                ))}
                            </ul>
                        </div>

                        {/* Company */}
                        <div className="space-y-4">
                            <h3 className="font-semibold tracking-wide text-sm">COMPANY</h3>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                {companyLinks.map(({ label, href }) => (
                                    <li key={label}><Link href={href} className="hover:text-primary transition-colors">{label}</Link></li>
                                ))}
                            </ul>
                        </div>

                        {/* Newsletter */}
                        <div className="space-y-4">
                            <h3 className="font-semibold tracking-wide text-sm">STAY IN TOUCH</h3>
                            <p className="text-sm text-muted-foreground">Subscribe to receive updates, access to exclusive deals, and more.</p>
                            <NewsletterForm variant="desktop" />
                        </div>
                    </div>

                    <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
                        <p>© {new Date().getFullYear()} Cactovea. All rights reserved.</p>
                        <div className="flex flex-wrap gap-6">
                            {policyLinks.map(({ label, href }) => (
                                <Link key={label} href={href} className="hover:text-foreground transition-colors">{label}</Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

        </footer>
    );
}
