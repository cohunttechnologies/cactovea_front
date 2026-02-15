import Link from "next/link";

export default function Footer() {
    return (
        <footer className="bg-secondary/40 pt-16 pb-8 text-foreground border-t">
            <div className="container mx-auto px-4 md:px-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">

                    {/* Brand */}
                    <div className="space-y-4">
                        <h2 className="text-2xl font-serif font-bold tracking-tighter"><span className="text-primary">CACTO</span>VEA</h2>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            Redefining luxury with the power of nature. 100% Vegan, Sustainable, and Cruelty-free Cactus Leather from India.
                        </p>
                    </div>

                    {/* Shop */}
                    <div className="space-y-4">
                        <h3 className="font-semibold tracking-wide text-sm">SHOP</h3>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li><Link href="/collections/new-arrivals" className="hover:text-primary">New Arrivals</Link></li>
                            <li><Link href="/collections/office" className="hover:text-primary">Office & Work</Link></li>
                            <li><Link href="/collections/weekend" className="hover:text-primary">Weekend Vibes</Link></li>
                            <li><Link href="/collections/accessories" className="hover:text-primary">Accessories</Link></li>
                        </ul>
                    </div>

                    {/* Company */}
                    <div className="space-y-4">
                        <h3 className="font-semibold tracking-wide text-sm">COMPANY</h3>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li><Link href="/pages/about" className="hover:text-primary">Our Story</Link></li>
                            <li><Link href="/pages/sustainability" className="hover:text-primary">Sustainability</Link></li>
                            <li><Link href="/pages/corporate-gifting" className="hover:text-primary">Corporate Gifting</Link></li>
                            <li><Link href="/pages/blogs" className="hover:text-primary">Journal / Blog</Link></li>
                            <li><Link href="/pages/contact" className="hover:text-primary">Contact Us</Link></li>
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div className="space-y-4">
                        <h3 className="font-semibold tracking-wide text-sm">STAY IN TOUCH</h3>
                        <p className="text-sm text-muted-foreground">Subscribe to receive updates, access to exclusive deals, and more.</p>
                        <div className="flex gap-2">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="flex-1 px-3 py-2 bg-background border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                            />
                            <button className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-md hover:bg-primary/90 transition-colors">
                                Join
                            </button>
                        </div>
                    </div>
                </div>

                <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
                    <p>&copy; {new Date().getFullYear()} Cactovea. All rights reserved.</p>
                    <div className="flex flex-wrap gap-4 md:gap-6">
                        <Link href="/policies/privacy" className="hover:text-foreground">Privacy Policy</Link>
                        <Link href="/policies/terms" className="hover:text-foreground">Terms & Conditions</Link>
                        <Link href="/policies/returns" className="hover:text-foreground">Returns & Refunds</Link>
                        <Link href="/policies/shipping" className="hover:text-foreground">Shipping Policy</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
