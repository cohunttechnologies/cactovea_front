import { getPageSeo } from "@/lib/queries/seo";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
    const seo = await getPageSeo("corporate");
    return {
        title: seo?.metaTitle || "Corporate Gifting",
        description: seo?.metaDescription || "Elevate your brand with Cactovea's certified vegan leather corporate gifts. Sustainable, timeless, and impeccably crafted.",
        openGraph: seo?.ogImage ? { images: [{ url: seo.ogImage }] } : undefined,
        alternates: { canonical: "/corporate" },
    };
}

export default function CorporateLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
