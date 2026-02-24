import { prisma } from "@/lib/db";
import { getProducts, getFilterOptions } from "@/lib/queries/products";
import CollectionClient from "../all/CollectionClient";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { SortOption } from "@/types/product";

export const revalidate = 60;

type PageProps = {
    params: Promise<{ slug: string }>;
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

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const categoryDelegate = (prisma as any).category;
    if (!categoryDelegate) return { title: "Collection | Cactovea" };

    const category = await categoryDelegate.findUnique({
        where: { slug },
        select: { name: true, description: true, metaTitle: true, metaDescription: true, ogImage: true },
    });

    if (!category) return { title: "Collection Not Found | Cactovea" };

    return {
        title: category.metaTitle || `${category.name} Collection`,
        description: category.metaDescription || category.description || `Shop ${category.name} collection of sustainable cactus leather bags.`,
        openGraph: category.ogImage ? { images: [{ url: category.ogImage }] } : undefined,
        alternates: { canonical: `/collections/${slug}` },
    };
}

export default async function DynamicCollectionPage({ params, searchParams }: PageProps) {
    const { slug } = await params;
    const sp = await searchParams;

    const categoryDelegate = (prisma as any).category;
    if (!categoryDelegate) notFound();

    const category = await categoryDelegate.findUnique({
        where: { slug },
        select: { id: true, name: true, description: true },
    });

    if (!category) notFound();

    const sort = (sp.sort || "recommended") as SortOption;
    const colors = sp.colors?.split(",").filter(Boolean);
    const materials = sp.materials?.split(",").filter(Boolean);

    const [productsData, filterOptions] = await Promise.all([
        getProducts({
            page: sp.page ? parseInt(sp.page) : 1,
            pageSize: 6,
            sort,
            categories: [slug],
            colors,
            materials,
            minPrice: sp.minPrice ? parseFloat(sp.minPrice) : undefined,
            maxPrice: sp.maxPrice ? parseFloat(sp.maxPrice) : undefined,
        }),
        getFilterOptions([slug]),
    ]);

    return (
        <CollectionClient
            products={productsData.products}
            total={productsData.total}
            page={productsData.page}
            totalPages={productsData.totalPages}
            filterOptions={filterOptions}
            activeFilters={{
                categories: [],
                colors: colors || [],
                materials: materials || [],
                minPrice: sp.minPrice ? parseFloat(sp.minPrice) : undefined,
                maxPrice: sp.maxPrice ? parseFloat(sp.maxPrice) : undefined,
            }}
            activeSort={sort}
            collectionTitle={category.name}
            collectionDescription={category.description || undefined}
            collectionSlug={slug}
        />
    );
}
