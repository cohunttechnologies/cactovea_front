import { getAllProducts, getProductBySlug } from "@/lib/products";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductLayout from "@/components/shop/ProductLayout";

// 1. Dynamic Metadata for SEO
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const product = getProductBySlug(slug);
    if (!product) {
        return { title: "Product Not Found | Cactovea" };
    }

    return {
        title: `${product.name} | Cactovea Premium Leather`,
        description: product.description || `Buy ${product.name} - Handcrafted sustainable cactus leather.`,
        openGraph: {
            images: [product.images[0]],
        },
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
    const product = getProductBySlug(slug);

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
