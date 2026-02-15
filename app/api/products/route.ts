import { NextRequest, NextResponse } from "next/server";
import { getProducts } from "@/lib/queries/products";
import type { SortOption } from "@/types/product";

export async function GET(request: NextRequest) {
    const sp = request.nextUrl.searchParams;

    const page = sp.get("page") ? parseInt(sp.get("page")!) : 1;
    const pageSize = sp.get("pageSize") ? parseInt(sp.get("pageSize")!) : 6;
    const sort = (sp.get("sort") || "recommended") as SortOption;
    const categories = sp.get("categories")?.split(",").filter(Boolean);
    const colors = sp.get("colors")?.split(",").filter(Boolean);
    const materials = sp.get("materials")?.split(",").filter(Boolean);
    const minPrice = sp.get("minPrice") ? parseFloat(sp.get("minPrice")!) : undefined;
    const maxPrice = sp.get("maxPrice") ? parseFloat(sp.get("maxPrice")!) : undefined;
    const search = sp.get("q") || undefined;

    const data = await getProducts({
        page,
        pageSize,
        sort,
        categories,
        colors,
        materials,
        minPrice,
        maxPrice,
        search,
    });

    return NextResponse.json(data);
}
