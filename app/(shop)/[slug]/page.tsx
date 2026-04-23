import { getAllProducts, getProductBySlug } from "@/lib/products";
import { getProductBySlugDB } from "@/lib/queries/products";
import { prisma } from "@/lib/db";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductLayout from "@/components/shop/ProductLayout";

// 1. Dynamic Metadata for SEO — fetch from DB for admin-managed fields
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;

    // Try DB first for SEO fields
    const productDelegate = (prisma as any).product;
    if (productDelegate) {
        try {
            const dbProduct = await productDelegate.findUnique({
                where: { slug },
                select: { name: true, description: true, metaTitle: true, metaDescription: true, ogImage: true, images: { select: { url: true }, take: 1 } },
            });
            if (dbProduct) {
                const firstImage = dbProduct.ogImage || dbProduct.images?.[0]?.url;
                return {
                    title: dbProduct.metaTitle || dbProduct.name,
                    description: dbProduct.metaDescription || dbProduct.description || `Buy ${dbProduct.name} - Handcrafted sustainable cactus leather.`,
                    openGraph: firstImage ? { images: [{ url: firstImage }] } : undefined,
                    alternates: { canonical: `/${slug}` },
                };
            }
        } catch {}
    }

    // Fallback to static data
    const product = getProductBySlug(slug);
    if (!product) {
        return { title: "Product Not Found | Cactovea" };
    }

    return {
        title: `${product.name}`,
        description: product.description || `Buy ${product.name} - Handcrafted sustainable cactus leather.`,
        openGraph: { images: [product.images[0]] },
        alternates: { canonical: `/${slug}` },
    };
}

export async function generateStaticParams() {
    const products = getAllProducts();
    // Generate only a subset to avoid build times in dev, or all if needed.
    // limiting to first 10 for performance in dev
    return products.slice(0, 10).map((product) => ({
        slug: product.id,
    }));
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;

    // Try database first, then fallback to static data
    const product = await getProductBySlugDB(slug) || getProductBySlug(slug);

    if (!product) {
        notFound();
    }

    // 2. Structured Data (JSON-LD) for Rich Results
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": product.name,
        "image": product.images,
        "description": product.description,
        "brand": {
            "@type": "Brand",
            "name": "Cactovea"
        },
        "offers": {
            "@type": "Offer",
            "url": `https://cactovea.com/${product.id}`,
            "priceCurrency": "INR",
            "price": product.price,
            "availability": "https://schema.org/InStock"
        },
        "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": product.rating,
            "reviewCount": "234" // Mock review count
        }
    };

    return (
        <article className="bg-white min-h-screen">
            {/* JSON-LD Injection */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            {/* Delegate to Client Component for Amazon-style Layout */}
            <ProductLayout product={product} />
        </article>
    );
}
