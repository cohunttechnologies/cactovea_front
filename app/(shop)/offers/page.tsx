import { Tag, Copy } from "lucide-react";
import Link from "next/link";
import { getPageSeo } from "@/lib/queries/seo";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
    const seo = await getPageSeo("offers");
    return {
        title: seo?.metaTitle || "Coupons & Offers",
        description: seo?.metaDescription || "Exclusive deals and coupons on Cactovea's sustainable cactus leather bags.",
        openGraph: seo?.ogImage ? { images: [{ url: seo.ogImage }] } : undefined,
        alternates: { canonical: "/offers" },
    };
}

export default function OffersPage() {
    return (
        <div className="min-h-[60vh] py-12 px-4 bg-[#FAFAFA]">
            <div className="container mx-auto max-w-md">
                <div className="text-center mb-10">
                    <Tag className="w-12 h-12 mx-auto text-[#1A1A1A] mb-4" />
                    <h1 className="text-3xl font-serif font-medium text-[#1A1A1A]">Coupons & Offers</h1>
                    <p className="text-gray-500 mt-2">Exclusive deals just for you</p>
                </div>

                <div className="space-y-4">
                    {/* Mock Offer 1 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
                        <div className="absolute top-0 right-0 bg-[#E8F5E9] text-[#2E7D32] text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                            First Order
                        </div>
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <h3 className="text-xl font-bold text-[#1A1A1A]">Flat 20% OFF</h3>
                                <p className="text-sm text-gray-500">On your first purchase above ₹2000</p>
                            </div>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3 flex items-center justify-between border border-dashed border-gray-300">
                            <span className="font-mono font-bold text-[#1A1A1A] tracking-widest">WELCOME20</span>
                            <button className="text-xs font-bold text-[#5C7A65] uppercase flex items-center gap-1 hover:text-[#2E7D32]">
                                <Copy className="w-3 h-3" /> Copy
                            </button>
                        </div>
                    </div>

                    {/* Mock Offer 2 */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden grayscale opacity-75">
                        <div className="absolute top-0 right-0 bg-gray-100 text-gray-500 text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                            Expired
                        </div>
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <h3 className="text-xl font-bold text-[#1A1A1A]">Free Shipping</h3>
                                <p className="text-sm text-gray-500">On all orders this weekend</p>
                            </div>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3 flex items-center justify-between border border-dashed border-gray-300">
                            <span className="font-mono font-bold text-gray-400 tracking-widest">FREESHIP</span>
                            <button className="text-xs font-bold text-gray-400 uppercase flex items-center gap-1 cursor-not-allowed">
                                <Copy className="w-3 h-3" /> Copy
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mt-12 text-center">
                    <Link href="/collections/all" className="inline-block px-8 py-3 bg-[#1A1A1A] text-white rounded-full font-medium shadow-lg hover:shadow-xl hover:bg-gray-800 transition-all">
                        Shop Now
                    </Link>
                </div>

            </div>
        </div>
    );
}
