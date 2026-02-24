import { getProducts, getFilterOptions } from "@/lib/queries/products";
import CollectionClient from "./CollectionClient";
import type { Metadata } from "next";
import type { SortOption } from "@/types/product";

export const revalidate = 60;

export const metadata: Metadata = {
    title: "Shop All | Cactovea Premium Cactus Leather",
    description: "Browse our complete collection of sustainable cactus leather bags and accessories.",
    alternates: { canonical: "/collections/all" },
};

type PageProps = {
    searchParams: Promise<{
        page?: string;
        sort?: string;
        categories?: string;
        colors?: string;
        materials?: string;
        minPrice?: string;
        maxPrice?: string;
        q?: string;
    }>;
};

export default async function ShopAllPage({ searchParams }: PageProps) {
    const params = await searchParams;

    const sort = (params.sort || "recommended") as SortOption;
    const categories = params.categories?.split(",").filter(Boolean);
    const colors = params.colors?.split(",").filter(Boolean);
    const materials = params.materials?.split(",").filter(Boolean);

    const [productsData, filterOptions] = await Promise.all([
        getProducts({
            page: params.page ? parseInt(params.page) : 1,
            pageSize: 6,
            sort,
            categories,
            colors,
            materials,
            minPrice: params.minPrice ? parseFloat(params.minPrice) : undefined,
            maxPrice: params.maxPrice ? parseFloat(params.maxPrice) : undefined,
            search: params.q,
        }),
        getFilterOptions(),
    ]);

    return (
        <CollectionClient
            products={productsData.products}
            total={productsData.total}
            page={productsData.page}
            totalPages={productsData.totalPages}
            filterOptions={filterOptions}
            activeFilters={{
                categories: categories || [],
                colors: colors || [],
                materials: materials || [],
                minPrice: params.minPrice ? parseFloat(params.minPrice) : undefined,
                maxPrice: params.maxPrice ? parseFloat(params.maxPrice) : undefined,
            }}
            activeSort={sort}
        />
    );
}
