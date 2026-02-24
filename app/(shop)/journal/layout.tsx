import { getPageSeo } from "@/lib/queries/seo";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
    const seo = await getPageSeo("journal");
    return {
        title: seo?.metaTitle || "The Journal",
        description: seo?.metaDescription || "Stories about sustainable fashion, slow living, and the art of cactus leather craftsmanship.",
        openGraph: seo?.ogImage ? { images: [{ url: seo.ogImage }] } : undefined,
        alternates: { canonical: "/journal" },
    };
}

export default function JournalLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
