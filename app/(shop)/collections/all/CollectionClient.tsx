"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ChevronDown, SlidersHorizontal, Briefcase, Loader2, Check, ArrowUpDown, X, Sparkles, TrendingUp, TrendingDown, Clock, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import FilterSidebar from "@/components/shop/FilterSidebar";
import ProductCard from "@/components/shop/ProductCard";
import type { ProductListItem, FilterOptions, ActiveFilters, SortOption } from "@/types/product";

const sortOptions = [
    { label: "Recommended", shortLabel: "Best Match", value: "recommended", icon: Sparkles },
    { label: "Price: Low to High", shortLabel: "Price ↑", value: "price_asc", icon: TrendingUp },
    { label: "Price: High to Low", shortLabel: "Price ↓", value: "price_desc", icon: TrendingDown },
    { label: "Newest First", shortLabel: "Newest", value: "newest", icon: Clock },
    { label: "Best Rating", shortLabel: "Rating", value: "rating", icon: Star },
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
    const stickyHeaderRef = useRef<HTMLDivElement>(null);
    const [sidebarTop, setSidebarTop] = useState(140);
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
            setAllProducts(prev => {
                const existingIds = new Set(prev.map(p => p.id));
                return [...prev, ...data.products.filter((p: ProductListItem) => !existingIds.has(p.id))];
            });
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

        // Measure sticky header height so the sidebar top + height stays perfectly aligned
        const updateSidebarTop = () => {
            if (stickyHeaderRef.current) {
                const NAVBAR_HEIGHT = 65;
                setSidebarTop(NAVBAR_HEIGHT + stickyHeaderRef.current.offsetHeight);
            }
        };

        updateSidebarTop();
        const resizeObserver = new ResizeObserver(updateSidebarTop);
        if (stickyHeaderRef.current) resizeObserver.observe(stickyHeaderRef.current);

        return () => {
            window.removeEventListener("scroll", handleScroll);
            resizeObserver.disconnect();
        };
    }, []);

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

    const currentSortOption = sortOptions.find(s => s.value === activeSort) ?? sortOptions[0];
    const currentSortLabel = currentSortOption.label;
    const CurrentSortIcon = currentSortOption.icon;

    const activeFilterCount =
        activeFilters.categories.length +
        activeFilters.colors.length +
        activeFilters.materials.length +
        (activeFilters.minPrice !== undefined || activeFilters.maxPrice !== undefined ? 1 : 0);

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
            <div ref={stickyHeaderRef} className={`sticky top-[58px] md:top-[65px] z-30 bg-white transition-all duration-300 border-b border-gray-100 ${isHeaderSticky ? "shadow-sm" : ""}`}>
                <div className="container mx-auto px-4 md:px-8">

                    {/* ── Mobile Layout ── */}
                    <div className="md:hidden py-2.5 space-y-2">
                        {/* Title + Count Badge */}
                        <div className="flex items-center justify-between gap-2">
                            <h1 className="font-serif font-bold text-[#1A1A1A] text-[1.15rem] leading-snug truncate">
                                {collectionTitle}
                            </h1>
                            <span className="shrink-0 text-[11px] font-semibold text-[#5C7A65] bg-[#5C7A65]/10 px-2.5 py-1 rounded-full whitespace-nowrap">
                                {total} items
                            </span>
                        </div>

                        {/* Filters + Sort Pills */}
                        <div className="flex gap-2">
                            {/* Filters — green + badge when active */}
                            <button
                                onClick={() => setIsMobileFilterOpen(true)}
                                className={`flex-1 flex items-center justify-center gap-1.5 rounded-full py-2 text-[11px] font-bold uppercase tracking-wider transition-colors ${activeFilterCount > 0 ? "bg-[#5C7A65] text-white" : "bg-[#1A1A1A] text-white"}`}
                            >
                                <SlidersHorizontal className="w-3.5 h-3.5" />
                                Filters
                                {activeFilterCount > 0 && (
                                    <span className="bg-white text-[#5C7A65] w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold leading-none">
                                        {activeFilterCount}
                                    </span>
                                )}
                            </button>

                            {/* Sort — shows current sort's unique icon */}
                            <div className="relative flex-1">
                                <button
                                    onClick={(e) => { e.stopPropagation(); setIsSortOpen(!isSortOpen); }}
                                    className={`flex items-center justify-center gap-1.5 w-full rounded-full py-2 text-[11px] font-bold uppercase tracking-wider transition-colors border ${activeSort !== "recommended" ? "border-[#5C7A65] text-[#5C7A65] bg-[#5C7A65]/5" : "border-gray-300 text-[#1A1A1A] hover:bg-gray-50"}`}
                                >
                                    <CurrentSortIcon className="w-3.5 h-3.5 shrink-0" />
                                    {currentSortOption.shortLabel}
                                    <ChevronDown className={`w-3 h-3 transition-transform ${isSortOpen ? "rotate-180" : ""}`} />
                                </button>
                                {isSortOpen && (
                                    <div
                                        className="absolute top-full right-0 bg-white border border-gray-200 rounded-xl shadow-xl mt-1.5 z-50 py-1 w-52"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        {sortOptions.map((opt) => {
                                            const Icon = opt.icon;
                                            const isActive = activeSort === opt.value;
                                            return (
                                                <button
                                                    key={opt.value}
                                                    onClick={() => handleSortChange(opt.value)}
                                                    className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-3 transition-colors ${isActive ? "bg-[#5C7A65]/5 text-[#5C7A65] font-bold" : "text-gray-700 hover:bg-gray-50"}`}
                                                >
                                                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-[#5C7A65]" : "text-gray-400"}`} />
                                                    <span className="flex-1">{opt.label}</span>
                                                    {isActive && <Check className="w-3.5 h-3.5 shrink-0" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Active filter chips — one-tap removal */}
                        {activeFilterCount > 0 && (
                            <div className="flex items-center gap-2">
                                {/* Scrollable chips with right-fade hint */}
                                <div className="relative flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                                        {activeFilters.categories.map(slug => {
                                            const name = filterOptions.categories.find(c => c.slug === slug)?.name || slug;
                                            return (
                                                <button key={`cat-${slug}`} onClick={() => handleToggleFilter("categories", slug)}
                                                    className="shrink-0 flex items-center gap-1 bg-[#5C7A65]/10 text-[#5C7A65] border border-[#5C7A65]/25 px-2.5 py-1 rounded-full text-[11px] font-medium">
                                                    {name} <X className="w-3 h-3" />
                                                </button>
                                            );
                                        })}
                                        {activeFilters.colors.map(color => (
                                            <button key={`col-${color}`} onClick={() => handleToggleFilter("colors", color)}
                                                className="shrink-0 flex items-center gap-1 bg-[#5C7A65]/10 text-[#5C7A65] border border-[#5C7A65]/25 px-2.5 py-1 rounded-full text-[11px] font-medium">
                                                {color} <X className="w-3 h-3" />
                                            </button>
                                        ))}
                                        {activeFilters.materials.map(id => {
                                            const name = filterOptions.materials.find(m => m.id === id)?.name || id;
                                            return (
                                                <button key={`mat-${id}`} onClick={() => handleToggleFilter("materials", id)}
                                                    className="shrink-0 flex items-center gap-1 bg-[#5C7A65]/10 text-[#5C7A65] border border-[#5C7A65]/25 px-2.5 py-1 rounded-full text-[11px] font-medium">
                                                    {name} <X className="w-3 h-3" />
                                                </button>
                                            );
                                        })}
                                        {(activeFilters.minPrice !== undefined || activeFilters.maxPrice !== undefined) && (
                                            <button onClick={() => handlePriceChange(undefined, undefined)}
                                                className="shrink-0 flex items-center gap-1 bg-[#5C7A65]/10 text-[#5C7A65] border border-[#5C7A65]/25 px-2.5 py-1 rounded-full text-[11px] font-medium">
                                                ₹{(activeFilters.minPrice || 0).toLocaleString("en-IN")}–{activeFilters.maxPrice ? `₹${activeFilters.maxPrice.toLocaleString("en-IN")}` : "+"} <X className="w-3 h-3" />
                                            </button>
                                        )}
                                    </div>
                                    {/* Right fade — signals chips continue beyond visible area */}
                                    <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent pointer-events-none" />
                                </div>

                                {/* Clear all — always visible, outside scroll */}
                                <button
                                    onClick={handleClearAll}
                                    className="shrink-0 text-[11px] font-bold text-red-400 hover:text-red-500 transition-colors whitespace-nowrap"
                                >
                                    Clear all
                                </button>
                            </div>
                        )}
                    </div>

                    {/* ── Desktop Layout ── */}
                    <div className={`hidden md:flex flex-col transition-all duration-300 ${isHeaderSticky ? "py-2.5 gap-0" : "py-5 gap-1.5"}`}>

                        {/* Eyebrow — fades out when sticky */}
                        <span className={`text-[#5C7A65] text-[10px] font-bold tracking-[0.3em] uppercase transition-all duration-300 overflow-hidden ${isHeaderSticky ? "max-h-0 opacity-0" : "max-h-5 opacity-100"}`}>
                            Collection
                        </span>

                        {/* Title row + Sort */}
                        <div className="flex items-center justify-between gap-6">
                            {/* Left: title + count badge */}
                            <div className="flex items-center gap-3 min-w-0">
                                <h1 className={`font-serif font-bold text-[#1A1A1A] transition-all duration-300 leading-tight ${isHeaderSticky ? "text-xl" : "text-3xl"}`}>
                                    {collectionTitle}
                                </h1>
                                <span className={`shrink-0 text-[11px] font-semibold text-[#5C7A65] bg-[#5C7A65]/10 px-2.5 py-1 rounded-full transition-all duration-300 ${isHeaderSticky ? "opacity-100" : "opacity-90"}`}>
                                    {total} items
                                </span>
                            </div>

                            {/* Right: Sort bordered button with current sort icon */}
                            <div className="relative shrink-0">
                                <button
                                    onClick={(e) => { e.stopPropagation(); setIsSortOpen(!isSortOpen); }}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm transition-all duration-200 ${isSortOpen
                                        ? "border-[#1A1A1A] bg-gray-50"
                                        : activeSort !== "recommended"
                                            ? "border-[#5C7A65] text-[#5C7A65] bg-[#5C7A65]/5 hover:bg-[#5C7A65]/10"
                                            : "border-gray-200 hover:border-gray-400 bg-white"
                                    }`}
                                >
                                    <CurrentSortIcon className={`w-3.5 h-3.5 shrink-0 ${activeSort !== "recommended" ? "text-[#5C7A65]" : "text-gray-400"}`} />
                                    <span className="text-gray-400 text-xs font-medium">Sort</span>
                                    <span className={`font-semibold ${activeSort !== "recommended" ? "text-[#5C7A65]" : "text-[#1A1A1A]"}`}>
                                        {currentSortLabel}
                                    </span>
                                    <ChevronDown className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${isSortOpen ? "rotate-180" : ""}`} />
                                </button>
                                {isSortOpen && (
                                    <div
                                        className="absolute top-full right-0 bg-white border border-gray-200 rounded-xl shadow-xl mt-1.5 z-50 py-1 w-56"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        {sortOptions.map((opt) => {
                                            const Icon = opt.icon;
                                            const isActive = activeSort === opt.value;
                                            return (
                                                <button
                                                    key={opt.value}
                                                    onClick={() => handleSortChange(opt.value)}
                                                    className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-3 transition-colors ${isActive ? "bg-[#5C7A65]/5 text-[#5C7A65] font-bold" : "text-gray-700 hover:bg-gray-50"}`}
                                                >
                                                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-[#5C7A65]" : "text-gray-400"}`} />
                                                    <span className="flex-1">{opt.label}</span>
                                                    {isActive && <Check className="w-3.5 h-3.5 shrink-0" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>

                </div>
            </div>

            <div className="container mx-auto px-4 md:px-8">
                <div className="flex flex-col md:flex-row items-start gap-8 mt-8">
                    {/* Desktop Sidebar — independently scrollable, never moves the page */}
                    <div
                        className="hidden md:block sticky shrink-0 w-64"
                        style={{ top: sidebarTop, height: `calc(100vh - ${sidebarTop}px)` }}
                    >
                        <div className="relative h-full">
                            {/* Scrollable area — overscroll-contain stops page from scrolling when sidebar reaches end */}
                            <div className="h-full overflow-y-auto overscroll-contain pb-16
                                [&::-webkit-scrollbar]:w-1.5
                                [&::-webkit-scrollbar-thumb]:rounded-full
                                [&::-webkit-scrollbar-thumb]:bg-gray-200
                                [&::-webkit-scrollbar-track]:bg-transparent">
                                <FilterSidebar
                                    filterOptions={filterOptions}
                                    activeFilters={activeFilters}
                                    onToggleFilter={handleToggleFilter}
                                    onPriceChange={handlePriceChange}
                                    onClearAll={handleClearAll}
                                />
                            </div>
                            {/* Bottom gradient — signals more filters below */}
                            <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-white to-transparent pointer-events-none" />
                        </div>
                    </div>

                    {/* Mobile Filter — Bottom Sheet */}
                    <AnimatePresence>
                        {isMobileFilterOpen && (
                            <>
                                {/* Backdrop */}
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="md:hidden fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
                                    onClick={() => setIsMobileFilterOpen(false)}
                                />

                                {/* Sheet */}
                                <motion.div
                                    initial={{ y: "100%" }}
                                    animate={{ y: 0 }}
                                    exit={{ y: "100%" }}
                                    transition={{ type: "spring", damping: 32, stiffness: 320 }}
                                    className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl shadow-2xl flex flex-col"
                                    style={{ maxHeight: "90dvh" }}
                                >
                                    {/* Drag handle */}
                                    <div className="flex justify-center pt-3 pb-1 shrink-0">
                                        <div className="w-10 h-1 bg-gray-200 rounded-full" />
                                    </div>

                                    {/* Sheet header */}
                                    <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 shrink-0">
                                        <div className="flex items-center gap-2">
                                            <h2 className="font-serif text-xl font-bold text-[#1A1A1A]">Filters</h2>
                                            {activeFilterCount > 0 && (
                                                <span className="text-[11px] font-bold text-white bg-[#5C7A65] w-5 h-5 rounded-full flex items-center justify-center">
                                                    {activeFilterCount}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {activeFilterCount > 0 && (
                                                <button
                                                    onClick={handleClearAll}
                                                    className="text-xs font-bold text-red-400 hover:text-red-500 transition-colors [-webkit-tap-highlight-color:transparent]"
                                                >
                                                    Clear All
                                                </button>
                                            )}
                                            <button
                                                onClick={() => setIsMobileFilterOpen(false)}
                                                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 transition-colors [-webkit-tap-highlight-color:transparent]"
                                            >
                                                <X className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Scrollable filter body */}
                                    <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-2 min-h-0">
                                        <FilterSidebar
                                            filterOptions={filterOptions}
                                            activeFilters={activeFilters}
                                            onToggleFilter={handleToggleFilter}
                                            onPriceChange={handlePriceChange}
                                            onClearAll={handleClearAll}
                                            hideHeader
                                        />
                                    </div>

                                    {/* Fixed footer CTAs */}
                                    <div className="shrink-0 px-5 py-4 border-t border-gray-100 flex gap-3 bg-white">
                                        {activeFilterCount > 0 && (
                                            <button
                                                onClick={() => { handleClearAll(); setIsMobileFilterOpen(false); }}
                                                className="flex-1 border border-gray-300 text-[#1A1A1A] py-3 rounded-full text-sm font-bold uppercase tracking-wider hover:bg-gray-50 transition-colors"
                                            >
                                                Clear All
                                            </button>
                                        )}
                                        <button
                                            onClick={() => setIsMobileFilterOpen(false)}
                                            className="flex-1 bg-[#1A1A1A] text-white py-3 rounded-full text-sm font-bold uppercase tracking-wider"
                                        >
                                            Show {total} Items
                                        </button>
                                    </div>
                                </motion.div>
                            </>
                        )}
                    </AnimatePresence>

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
