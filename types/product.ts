export type ProductListVariant = {
    id: string;
    colorName: string;
    colorCode: string | null;
    price: number | null;
    originalPrice: number | null;
    images: string[];
};

export type ProductListItem = {
    id: string;           // slug - used for URLs and wishlist API
    slug: string;
    name: string;
    price: number;
    originalPrice: number | null;
    discountPercent: number | null;
    rating: string;
    reviewCount: number;
    images: string[];
    tag: string | null;
    category: { name: string; slug: string };
    variants: ProductListVariant[];
};

export type FilterOption = {
    id: string;
    name: string;
    slug?: string;
    count: number;
    colorCode?: string | null;
};

export type FilterOptions = {
    categories: FilterOption[];
    colors: FilterOption[];
    materials: FilterOption[];
    priceRange: { min: number; max: number };
};

export type ProductsResponse = {
    products: ProductListItem[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
};

export type ActiveFilters = {
    categories: string[];
    colors: string[];
    materials: string[];
    minPrice?: number;
    maxPrice?: number;
};

export type SortOption = "recommended" | "price_asc" | "price_desc" | "newest" | "rating";
