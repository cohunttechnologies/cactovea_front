import CategoryShowcase from "@/components/CategoryShowcase";
import { LayoutGrid } from "lucide-react";
import { getPageSeo } from "@/lib/queries/seo";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
    const seo = await getPageSeo("categories");
    return {
        title: seo?.metaTitle || "All Categories",
        description: seo?.metaDescription || "Explore our sustainable luxury cactus leather collection by category.",
        openGraph: seo?.ogImage ? { images: [{ url: seo.ogImage }] } : undefined,
        alternates: { canonical: "/categories" },
    };
}

export default function CategoriesPage() {
    return (
        <div className="pt-8 pb-32">
            <div className="container mx-auto px-4 text-center mb-8">
                <LayoutGrid className="w-12 h-12 mx-auto text-[#1A1A1A] mb-4" />
                <h1 className="text-3xl font-serif font-medium text-[#1A1A1A]">All Categories</h1>
                <p className="text-gray-500 mt-2">Explore our sustainable luxury collection</p>
            </div>

            {/* Reuse the existing CategoryShowcase but maybe tweak layout if needed. 
            For now, just reusing it is a good start as it has tabs and grid. 
        */}
            <CategoryShowcase />
        </div>
    );
}
