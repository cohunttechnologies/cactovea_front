import { getProducts, getFilterOptions } from "@/lib/queries/products";
import CollectionClient from "../all/CollectionClient";
import type { Metadata } from "next";
import type { SortOption } from "@/types/product";

export const revalidate = 60;

export const metadata: Metadata = {
    title: "Office Collection | Cactovea Premium Cactus Leather",
    description: "Professional bags for the modern workspace. Sustainable cactus leather workwear collection.",
    alternates: { canonical: "/collections/office" },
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
    }>;
};

export default async function OfficeCollectionPage({ searchParams }: PageProps) {
    const params = await searchParams;

    const sort = (params.sort || "recommended") as SortOption;
    const extraCategories = params.categories?.split(",").filter(Boolean) || [];
    const colors = params.colors?.split(",").filter(Boolean);
    const materials = params.materials?.split(",").filter(Boolean);

    const [productsData, filterOptions] = await Promise.all([
        getProducts({
            page: params.page ? parseInt(params.page) : 1,
            pageSize: 6,
            sort,
            categories: ["office", ...extraCategories],
            colors,
            materials,
            minPrice: params.minPrice ? parseFloat(params.minPrice) : undefined,
            maxPrice: params.maxPrice ? parseFloat(params.maxPrice) : undefined,
        }),
        getFilterOptions(["office"]),
    ]);

    return (
        <CollectionClient
            products={productsData.products}
            total={productsData.total}
            page={productsData.page}
            totalPages={productsData.totalPages}
            filterOptions={filterOptions}
            activeFilters={{
                categories: extraCategories,
                colors: colors || [],
                materials: materials || [],
                minPrice: params.minPrice ? parseFloat(params.minPrice) : undefined,
                maxPrice: params.maxPrice ? parseFloat(params.maxPrice) : undefined,
            }}
            activeSort={sort}
            collectionTitle="The Office Edit"
            collectionDescription="Professional, polished, and practical — bags designed for the modern workspace."
            collectionSlug="office"
        />
    );
}
