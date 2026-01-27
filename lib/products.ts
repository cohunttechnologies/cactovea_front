export type ProductVariant = {
    colorName: string;
    colorCode: string;
    price: number;
    originalPrice: number | null;
    images: string[];
};

export type Product = {
    id: string;
    name: string;
    description?: string;
    price: number;
    originalPrice: number | null;
    discountPercent: number | null;
    rating: string;
    images: string[];
    tag: string | null;
    variants: ProductVariant[];
    features?: string[];
};

// Internal pool of images
const imagePool = [
    "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1590874102907-73548774ff09?auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?auto=format&fit=crop&q=80"
];

const categories = ["All Bestsellers", "Tote", "Shoulder", "Top Handle", "Crossbody", "Mini & Micro", "Workwear"];

export const getAllProducts = (): Product[] => {
    let allProducts: Product[] = [];

    categories.forEach(cat => {
        const catProducts = Array.from({ length: 8 }).map((_, i) => {
            const basePrice = 4000 + (i * 500);
            const isDiscounted = i % 3 === 0;
            const originalPrice = isDiscounted ? basePrice + 1500 : null;
            const discountPercent = isDiscounted ? Math.round(((originalPrice! - basePrice) / originalPrice!) * 100) : null;

            const hasVariants = i === 0 || i === 3;
            const variants = hasVariants ? [
                {
                    colorName: "Midnight Black",
                    colorCode: "#1A1A1A",
                    price: basePrice,
                    originalPrice: originalPrice,
                    images: [
                        imagePool[(i) % imagePool.length],
                        imagePool[(i + 1) % imagePool.length],
                        imagePool[(i + 2) % imagePool.length],
                    ]
                },
                {
                    colorName: "Desert Sand",
                    colorCode: "#D2B48C",
                    price: basePrice + 500,
                    originalPrice: originalPrice ? originalPrice + 500 : null,
                    images: [
                        imagePool[(i + 2) % imagePool.length],
                        imagePool[(i + 3) % imagePool.length],
                        imagePool[(i + 4) % imagePool.length],
                    ]
                },
                {
                    colorName: "Forest Green",
                    colorCode: "#2E4A3B",
                    price: basePrice + 200,
                    originalPrice: null,
                    images: [
                        imagePool[(i + 4) % imagePool.length],
                        imagePool[(i + 5) % imagePool.length],
                        imagePool[(i) % imagePool.length],
                    ]
                }
            ] : [];

            return {
                id: `${cat.toLowerCase().replace(/\s+/g, '-')}-${i}`,
                name: `${cat} ${i % 2 === 0 ? 'Classic Tote' : 'Signature Satchel'}`,
                description: "Handcrafted from premium cactus leather, this bag combines sustainable luxury with everyday functionality. Designed for the modern individual who values both style and ethics.",
                price: basePrice,
                originalPrice: originalPrice,
                discountPercent: discountPercent,
                rating: (4 + (i * 0.1) % 1).toFixed(1),
                images: [
                    imagePool[(i) % imagePool.length],
                    imagePool[(i + 1) % imagePool.length],
                    imagePool[(i + 2) % imagePool.length],
                ],
                tag: i === 0 ? "Bestseller" : i === 2 ? "New" : (isDiscounted ? "Sale" : null),
                variants: variants,
                features: [
                    "100% Vegan Cactus Leather",
                    "Handcrafted in India",
                    "Water-resistant & Durable",
                    "PETA Approved"
                ]
            };
        });
        allProducts = [...allProducts, ...catProducts];
    });

    return allProducts;
};

export const getProductBySlug = (slug: string): Product | undefined => {
    const products = getAllProducts();
    return products.find(p => p.id === slug);
};
