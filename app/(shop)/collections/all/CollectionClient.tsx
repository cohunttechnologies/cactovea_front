"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ChevronDown, SlidersHorizontal, Briefcase, Loader2 } from "lucide-react";
import FilterSidebar from "@/components/shop/FilterSidebar";
import ProductCard from "@/components/shop/ProductCard";
import type { ProductListItem, FilterOptions, ActiveFilters, SortOption } from "@/types/product";

const sortOptions = [
    { label: "Recommended", value: "recommended" },
    { label: "Price: Low to High", value: "price_asc" },
    { label: "Price: High to Low", value: "price_desc" },
    { label: "Newest First", value: "newest" },
    { label: "Best Rating", value: "rating" },
];

type CollectionClientProps = {
    products: ProductListItem[];
    total: number;
    page: number;
    totalPages: number;
    filterOptions: FilterOptions;
    activeFilters: ActiveFilters;
    activeSort: SortOption;
    collectionTitle?: string;
    collectionDescription?: string;
    collectionSlug?: string;
};

export default function CollectionClient({
    products,
    total,
    totalPages,
    filterOptions,
    activeFilters,
    activeSort,
    collectionTitle = "Shop All Categories",
    collectionDescription,
    collectionSlug,
}: CollectionClientProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
    const [isSortOpen, setIsSortOpen] = useState(false);
    const sidebarRef = useRef<HTMLDivElement>(null);
    const [stickyTop, setStickyTop] = useState("140px");
    const [isHeaderSticky, setIsHeaderSticky] = useState(false);

    // Infinite scroll state
    const [allProducts, setAllProducts] = useState<ProductListItem[]>(products);
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(totalPages > 1);
    const sentinelRef = useRef<HTMLDivElement>(null);

    // Reset when server props change (filter/sort navigation)
    useEffect(() => {
        setAllProducts(products);
        setCurrentPage(1);
        setHasMore(totalPages > 1);
    }, [products, totalPages]);

    // Build API query string from current URL search params
    const buildApiUrl = useCallback((page: number) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("page", String(page));
        params.set("pageSize", "6");
        if (collectionSlug) {
            const existing = params.get("categories");
            if (!existing?.includes(collectionSlug)) {
                params.set("categories", existing ? `${collectionSlug},${existing}` : collectionSlug);
            }
        }
        return `/api/products?${params.toString()}`;
    }, [searchParams, collectionSlug]);

    // Load more products
    const loadMore = useCallback(async () => {
        if (isLoadingMore || !hasMore) return;
        setIsLoadingMore(true);
        try {
            const nextPage = currentPage + 1;
            const res = await fetch(buildApiUrl(nextPage));
            if (!res.ok) throw new Error("Failed to fetch");
            const data = await res.json();
            setAllProducts(prev => [...prev, ...data.products]);
            setCurrentPage(nextPage);
            setHasMore(nextPage < data.totalPages);
        } catch (error) {
            console.error("Error loading more products:", error);
        } finally {
            setIsLoadingMore(false);
        }
    }, [isLoadingMore, hasMore, currentPage, buildApiUrl]);

    // Intersection Observer for infinite scroll
    useEffect(() => {
        const sentinel = sentinelRef.current;
        if (!sentinel) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    loadMore();
                }
            },
            { rootMargin: "200px" }
        );

        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [loadMore]);

    useEffect(() => {
        const handleScroll = () => setIsHeaderSticky(window.scrollY > 50);
        window.addEventListener("scroll", handleScroll);

        const handleResize = () => {
            if (sidebarRef.current) {
                const sidebarHeight = sidebarRef.current.offsetHeight;
                const windowHeight = window.innerHeight;
                if (sidebarHeight > windowHeight - 150) {
                    setStickyTop(`${windowHeight - sidebarHeight - 40}px`);
                } else {
                    setStickyTop("140px");
                }
            }
        };

        handleResize();
        const resizeObserver = new ResizeObserver(handleResize);
        if (sidebarRef.current) resizeObserver.observe(sidebarRef.current);
        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("scroll", handleScroll);
            resizeObserver.disconnect();
            window.removeEventListener("resize", handleResize);
        };
    }, [isMobileFilterOpen]);

    // Close sort dropdown on outside click
    useEffect(() => {
        if (!isSortOpen) return;
        const handleClick = () => setIsSortOpen(false);
        document.addEventListener("click", handleClick);
        return () => document.removeEventListener("click", handleClick);
    }, [isSortOpen]);

    const navigate = useCallback((params: URLSearchParams) => {
        const qs = params.toString();
        router.push(`${pathname}${qs ? `?${qs}` : ""}`);
    }, [router, pathname]);

    const handleSortChange = useCallback((sort: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (sort === "recommended") {
            params.delete("sort");
        } else {
            params.set("sort", sort);
        }
        params.delete("page");
        navigate(params);
        setIsSortOpen(false);
    }, [searchParams, navigate]);

    const handleToggleFilter = useCallback((type: "categories" | "colors" | "materials", value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        const current = params.get(type)?.split(",").filter(Boolean) || [];
        const updated = current.includes(value)
            ? current.filter(v => v !== value)
            : [...current, value];
        if (updated.length > 0) {
            params.set(type, updated.join(","));
        } else {
            params.delete(type);
        }
        params.delete("page");
        navigate(params);
    }, [searchParams, navigate]);

    const handlePriceChange = useCallback((min?: number, max?: number) => {
        const params = new URLSearchParams(searchParams.toString());
        if (min !== undefined) {
            params.set("minPrice", String(min));
        } else {
            params.delete("minPrice");
        }
        if (max !== undefined) {
            params.set("maxPrice", String(max));
        } else {
            params.delete("maxPrice");
        }
        params.delete("page");
        navigate(params);
    }, [searchParams, navigate]);

    const handleClearAll = useCallback(() => {
        navigate(new URLSearchParams());
    }, [navigate]);

    const currentSortLabel = sortOptions.find(s => s.value === activeSort)?.label || "Recommended";

    return (
        <div className="bg-white min-h-screen pt-4 md:pt-0 pb-4">
            <div className="h-4 md:h-8 w-full bg-white" />

            {/* Collection Header */}
            {collectionDescription && (
                <div className="container mx-auto px-4 md:px-8 mb-4">
                    <span className="text-[#5C7A65] font-bold tracking-[0.2em] text-xs uppercase mb-2 block">Collection</span>
                    <p className="text-gray-500 text-sm">{collectionDescription}</p>
                </div>
            )}

            {/* Sticky Header */}
            <div className={`sticky top-[58px] md:top-[65px] z-30 bg-white transition-all duration-300 ${isHeaderSticky ? "py-2 shadow-sm border-b border-gray-100" : "py-4"}`}>
                <div className="container mx-auto px-4 md:px-8">
                    <div className="flex flex-col md:flex-row items-end md:items-center justify-between gap-4">
                        <div className="flex items-baseline gap-2 w-full md:w-auto">
                            <h1 className={`font-serif font-bold text-[#1A1A1A] transition-all origin-left ${isHeaderSticky ? "text-xl" : "text-2xl md:text-3xl"}`}>
                                {collectionTitle}
                            </h1>
                            <span className="text-sm font-medium text-gray-500">* {total} Products Found</span>
                        </div>

                        <div className={`grid grid-cols-2 md:flex items-center gap-4 w-full md:w-auto justify-end transition-all ${isHeaderSticky ? "md:scale-90 md:origin-right" : ""}`}>
                            <button
                                className="md:hidden flex items-center justify-center gap-2 w-full border border-gray-300 rounded-full px-4 py-2.5 text-sm font-bold uppercase hover:bg-gray-50 transition-colors"
                                onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
                            >
                                <SlidersHorizontal className="w-4 h-4" /> Filters
                            </button>

                            <div className="relative w-full md:w-48">
                                <button
                                    onClick={(e) => { e.stopPropagation(); setIsSortOpen(!isSortOpen); }}
                                    className="flex items-center justify-between w-full text-sm font-bold text-[#1A1A1A] border-b border-gray-200 pb-2 hover:border-black transition-colors h-[42px]"
                                >
                                    Sort by: {currentSortLabel} <ChevronDown className={`w-4 h-4 transition-transform ${isSortOpen ? "rotate-180" : ""}`} />
                                </button>
                                {isSortOpen && (
                                    <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg mt-1 z-50 py-1" onClick={(e) => e.stopPropagation()}>
                                        {sortOptions.map((opt) => (
                                            <button
                                                key={opt.value}
                                                onClick={() => handleSortChange(opt.value)}
                                                className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors ${activeSort === opt.value ? "font-bold text-[#5C7A65]" : "text-gray-700"}`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 md:px-8">
                <div className="flex flex-col md:flex-row items-start gap-8 mt-8">
                    {/* Desktop Sidebar */}
                    <div ref={sidebarRef} className="hidden md:block sticky w-64 shrink-0 transition-all duration-300 ease-out" style={{ top: stickyTop }}>
                        <FilterSidebar
                            filterOptions={filterOptions}
                            activeFilters={activeFilters}
                            onToggleFilter={handleToggleFilter}
                            onPriceChange={handlePriceChange}
                            onClearAll={handleClearAll}
                        />
                    </div>

                    {/* Mobile Sidebar */}
                    {isMobileFilterOpen && (
                        <div className="md:hidden fixed inset-0 z-50 bg-white p-6 overflow-y-auto">
                            <div className="flex justify-between items-center mb-8">
                                <h2 className="text-2xl font-serif font-bold">Filters</h2>
                                <button onClick={() => setIsMobileFilterOpen(false)} className="text-sm underline">Close</button>
                            </div>
                            <FilterSidebar
                                filterOptions={filterOptions}
                                activeFilters={activeFilters}
                                onToggleFilter={(type, value) => { handleToggleFilter(type, value); }}
                                onPriceChange={(min, max) => { handlePriceChange(min, max); }}
                                onClearAll={() => { handleClearAll(); setIsMobileFilterOpen(false); }}
                            />
                            <button
                                onClick={() => setIsMobileFilterOpen(false)}
                                className="w-full bg-[#1A1A1A] text-white py-3 rounded-full font-bold uppercase tracking-wider mt-8"
                            >
                                Apply Filters
                            </button>
                        </div>
                    )}

                    {/* Product Grid */}
                    <div className="flex-1">
                        {allProducts.length > 0 ? (
                            <>
                                <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-6 md:gap-x-6 md:gap-y-10">
                                    {allProducts.map((product) => (
                                        <ProductCard key={product.id} item={product} />
                                    ))}
                                </div>

                                {/* Loading indicator */}
                                {isLoadingMore && (
                                    <div className="flex justify-center items-center py-10">
                                        <Loader2 className="w-6 h-6 animate-spin text-[#5C7A65]" />
                                        <span className="ml-2 text-sm text-gray-500">Loading more products...</span>
                                    </div>
                                )}

                                {/* Scroll sentinel */}
                                {hasMore && <div ref={sentinelRef} className="h-1" />}

                                {/* End of products */}
                                {!hasMore && allProducts.length > 6 && (
                                    <p className="text-center text-sm text-gray-400 py-10">You&apos;ve seen all {total} products</p>
                                )}
                            </>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-24 text-center">
                                <Briefcase className="w-16 h-16 text-gray-300 mb-6" />
                                <h3 className="font-serif text-2xl text-[#1A1A1A] mb-2">No products found</h3>
                                <p className="text-gray-500 mb-6">Try adjusting your filters or browse all categories.</p>
                                <button
                                    onClick={handleClearAll}
                                    className="bg-[#1A1A1A] text-white px-8 py-3 rounded-full font-bold uppercase tracking-wider text-sm hover:bg-[#5C7A65] transition-colors"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
