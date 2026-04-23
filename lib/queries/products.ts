import { prisma } from "@/lib/db";
import { withImageKitUrl } from "@/lib/utils";
import type { ProductListItem, ProductsResponse, FilterOptions, SortOption } from "@/types/product";

export type ProductQueryParams = {
    page?: number;
    pageSize?: number;
    sort?: SortOption;
    categories?: string[];
    colors?: string[];
    materials?: string[];
    minPrice?: number;
    maxPrice?: number;
    search?: string;
};

function buildWhere(params: ProductQueryParams) {
    const conditions: any[] = [];

    if (params.categories?.length) {
        conditions.push({ category: { slug: { in: params.categories } } });
    }

    if (params.colors?.length) {
        conditions.push({
            variants: {
                some: { colorName: { in: params.colors, mode: "insensitive" } },
            },
        });
    }

    if (params.materials?.length) {
        conditions.push({ materialId: { in: params.materials } });
    }

    if (params.minPrice !== undefined || params.maxPrice !== undefined) {
        const priceFilter: any = {};
        if (params.minPrice !== undefined) priceFilter.gte = params.minPrice;
        if (params.maxPrice !== undefined) priceFilter.lte = params.maxPrice;
        conditions.push({ basePrice: priceFilter });
    }

    if (params.search) {
        conditions.push({
            OR: [
                { name: { contains: params.search, mode: "insensitive" } },
                { description: { contains: params.search, mode: "insensitive" } },
            ],
        });
    }

    return conditions.length > 0 ? { AND: conditions } : {};
}

function buildOrderBy(sort: SortOption = "recommended") {
    switch (sort) {
        case "price_asc":
            return { basePrice: "asc" as const };
        case "price_desc":
            return { basePrice: "desc" as const };
        case "newest":
            return { createdAt: "desc" as const };
        case "rating":
            return { rating: "desc" as const };
        case "recommended":
        default:
            return { createdAt: "desc" as const };
    }
}

function mapProduct(product: any): ProductListItem {
    const variants = product.variants || [];
    const defaultVariant = variants.find((v: any) => v.isDefault) || variants[0];

    // If 1 variant, use its price; if multiple, use default variant's price; fallback to basePrice
    const displayPrice = defaultVariant?.price ? Number(defaultVariant.price) : Number(product.basePrice);
    const displayOriginalPrice = defaultVariant?.originalPrice
        ? Number(defaultVariant.originalPrice)
        : (product.originalPrice ? Number(product.originalPrice) : null);
    const discountPercent = displayOriginalPrice && displayOriginalPrice > displayPrice
        ? Math.round(((displayOriginalPrice - displayPrice) / displayOriginalPrice) * 100)
        : null;

    const productImages = (product.images || []).map((img: any) => withImageKitUrl(img.url));
    const variantImages = defaultVariant?.images?.map((img: any) => withImageKitUrl(img.url)) || [];
    const images = variantImages.length > 0 ? variantImages : productImages.length > 0 ? productImages : ["/placeholder-product.png"];

    return {
        id: product.slug,
        slug: product.slug,
        name: product.name,
        price: displayPrice,
        originalPrice: displayOriginalPrice,
        discountPercent,
        rating: Number(product.rating).toFixed(1),
        reviewCount: product.reviewCount || 0,
        images,
        tag: product.tags?.[0] || null,
        category: {
            name: product.category?.name || "",
            slug: product.category?.slug || "",
        },
        variants: (product.variants || []).map((v: any) => ({
            id: v.id,
            colorName: v.colorName,
            colorCode: v.colorCode || null,
            price: v.price ? Number(v.price) : null,
            originalPrice: v.originalPrice ? Number(v.originalPrice) : null,
            images: (v.images || []).map((img: any) => withImageKitUrl(img.url)),
        })),
    };
}

export async function getProducts(params: ProductQueryParams): Promise<ProductsResponse> {
    try {
        const productDelegate = (prisma as any).product;
        if (!productDelegate) return { products: [], total: 0, page: 1, pageSize: 6, totalPages: 0 };

        const page = params.page || 1;
        const pageSize = params.pageSize || 6;
        const where = buildWhere(params);
        const orderBy = buildOrderBy(params.sort);

        const [products, total] = await Promise.all([
            productDelegate.findMany({
                where,
                orderBy,
                skip: (page - 1) * pageSize,
                take: pageSize,
                select: {
                    id: true,
                    slug: true,
                    name: true,
                    basePrice: true,
                    originalPrice: true,
                    rating: true,
                    reviewCount: true,
                    tags: true,
                    category: { select: { name: true, slug: true } },
                    images: { select: { url: true }, take: 4 },
                    variants: {
                        select: {
                            id: true,
                            colorName: true,
                            colorCode: true,
                            price: true,
                            originalPrice: true,
                            isDefault: true,
                            images: { select: { url: true }, take: 3 },
                        },
                    },
                },
            }),
            productDelegate.count({ where }),
        ]);

        return {
            products: products.map(mapProduct),
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
        };
    } catch (error) {
        console.error("getProducts error:", error);
        return { products: [], total: 0, page: 1, pageSize: 6, totalPages: 0 };
    }
}

export async function getProductBySlugDB(slug: string) {
    try {
        const product = await prisma.product.findUnique({
            where: { slug },
            include: {
                category: true,
                material: true,
                occasion: true,
                pattern: true,
                closure: true,
                variants: { include: { images: true } },
                images: true,
            },
        });

        if (!product) return null;

        const basePrice = Number(product.basePrice);
        const defaultVariant = product.variants?.find((v: any) => v.isDefault) || product.variants?.[0];
        const originalPrice = defaultVariant?.originalPrice ? Number(defaultVariant.originalPrice) : (product.originalPrice ? Number(product.originalPrice) : null);
        const discountPercent = originalPrice && originalPrice > basePrice
            ? Math.round(((originalPrice - basePrice) / originalPrice) * 100)
            : null;

        const variantImages = defaultVariant?.images?.map((img: any) => withImageKitUrl(img.url, "w-1200,h-1200,fo-auto,q-100,f-webp")) || [];
        const productImages = (product.images || []).map((img: any) => withImageKitUrl(img.url, "w-1200,h-1200,fo-auto,q-100,f-webp"));
        const images = variantImages.length > 0 ? variantImages : productImages.length > 0 ? productImages : ["/placeholder-product.png"];

        return {
            id: product.slug,
            name: product.name,
            description: product.description || "",
            price: defaultVariant?.price ? Number(defaultVariant.price) : basePrice,
            originalPrice,
            discountPercent,
            rating: Number(product.rating).toFixed(1),
            images,
            tag: product.tags?.[0] || null,
            category: { name: product.category?.name || "", slug: product.category?.slug || "" },
            videoUrl: defaultVariant?.videoUrl || null,
            variants: (product.variants || []).map((v: any) => ({
                id: v.id,
                colorName: v.colorName,
                colorCode: v.colorCode || "",
                price: v.price ? Number(v.price) : basePrice,
                originalPrice: v.originalPrice ? Number(v.originalPrice) : null,
                images: (v.images || []).map((img: any) => withImageKitUrl(img.url, "w-1200,h-1200,fo-auto,q-100,f-webp")),
                videoUrl: v.videoUrl || null,
            })),
            features: product.features || [],
        };
    } catch (error) {
        console.error("getProductBySlugDB error:", error);
        return null;
    }
}

export async function getFilterOptions(collectionSlugs?: string[]): Promise<FilterOptions> {
    try {
        const categoryDelegate = (prisma as any).category;
        const variantDelegate = (prisma as any).productVariant;
        const materialDelegate = (prisma as any).material;
        const productDelegate = (prisma as any).product;

        if (!categoryDelegate) {
            return { categories: [], colors: [], materials: [], priceRange: { min: 0, max: 50000 } };
        }

        const productWhere = collectionSlugs?.length
            ? { category: { slug: { in: collectionSlugs } } }
            : {};

        const [categories, colors, materials, priceAgg] = await Promise.all([
            // Categories with product count
            categoryDelegate.findMany({
                select: {
                    id: true,
                    name: true,
                    slug: true,
                    _count: { select: { products: true } },
                },
                orderBy: { name: "asc" },
            }),

            // Unique colors from variants
            variantDelegate.groupBy({
                by: ["colorName", "colorCode"],
                _count: { id: true },
                where: collectionSlugs?.length
                    ? { product: { category: { slug: { in: collectionSlugs } } } }
                    : undefined,
            }),

            // Materials with product count
            materialDelegate.findMany({
                where: { isActive: true },
                select: {
                    id: true,
                    name: true,
                    _count: { select: { products: true } },
                },
                orderBy: { name: "asc" },
            }),

            // Price range
            productDelegate.aggregate({
                where: productWhere,
                _min: { basePrice: true },
                _max: { basePrice: true },
            }),
        ]);

        return {
            categories: categories
                .filter((c: any) => c._count.products > 0)
                .map((c: any) => ({
                    id: c.id,
                    name: c.name,
                    slug: c.slug,
                    count: c._count.products,
                })),
            colors: colors.map((c: any) => ({
                id: c.colorName,
                name: c.colorName,
                colorCode: c.colorCode || null,
                count: c._count.id,
            })),
            materials: materials
                .filter((m: any) => m._count.products > 0)
                .map((m: any) => ({
                    id: m.id,
                    name: m.name,
                    count: m._count.products,
                })),
            priceRange: {
                min: Number(priceAgg._min?.basePrice || 0),
                max: Number(priceAgg._max?.basePrice || 50000),
            },
        };
    } catch (error) {
        console.error("getFilterOptions error:", error);
        return { categories: [], colors: [], materials: [], priceRange: { min: 0, max: 50000 } };
    }
}
