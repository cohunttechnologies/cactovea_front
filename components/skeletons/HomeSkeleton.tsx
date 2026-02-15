import { Skeleton } from "@/components/ui/Skeleton";

export default function HomeSkeleton() {
    return (
        <div className="w-full bg-[#FAFAFA] overflow-hidden">
            {/* 1. HERO SKELETON (Matches HomeFirstFold) */}
            <section className="pt-10 pb-8 px-4 md:px-8">
                <div className="container mx-auto max-w-6xl">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-12 mb-12">
                        {/* Left Content */}
                        <div className="w-full md:w-1/2 flex flex-col items-center md:items-start gap-6">
                            <Skeleton className="h-6 w-48 rounded-full" /> {/* Badge */}
                            <div className="space-y-4 w-full flex flex-col items-center md:items-start">
                                <Skeleton className="h-12 w-3/4 md:w-full" /> {/* Heading Line 1 */}
                                <Skeleton className="h-12 w-2/3 md:w-4/5" />  {/* Heading Line 2 */}
                            </div>
                            <div className="space-y-2 w-full max-w-md">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-5/6" />
                                <Skeleton className="h-4 w-4/6" />
                            </div>
                            <div className="flex flex-col md:flex-row items-center gap-6 mt-4">
                                <Skeleton className="h-14 w-48 rounded-full" /> {/* Button */}
                                <div className="flex gap-4">
                                    <Skeleton className="h-12 w-12 rounded-full" /> {/* Trust Badge 1 */}
                                    <Skeleton className="h-12 w-12 rounded-full" /> {/* Trust Badge 2 */}
                                </div>
                            </div>
                        </div>

                        {/* Right Image */}
                        <div className="w-full md:w-1/2">
                            <Skeleton className="aspect-square md:aspect-4/3 w-full rounded-4xl bg-gray-200" />
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. CATEGORY SHOWCASE SKELETON */}
            <section className="pt-4 pb-10 bg-white px-4 md:px-8">
                <div className="container mx-auto max-w-7xl">
                    {/* Header */}
                    <div className="flex flex-col items-center gap-4 mb-12">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-10 w-64 md:w-96" />
                    </div>

                    {/* Sticky Tabs */}
                    <div className="mb-8 space-y-6">
                        <div className="flex justify-center gap-8">
                            <Skeleton className="h-6 w-20" />
                            <Skeleton className="h-6 w-20" />
                        </div>
                        <div className="flex justify-center gap-4 md:gap-8 overflow-hidden">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <Skeleton key={i} className="h-6 w-24 md:w-32" />
                            ))}
                        </div>
                    </div>

                    {/* Product Grid */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="flex flex-col gap-3">
                                <Skeleton className="aspect-3/4 w-full rounded-sm" /> {/* Image */}
                                <div className="flex flex-col items-center gap-2">
                                    <Skeleton className="h-5 w-3/4" /> {/* Title */}
                                    <Skeleton className="h-4 w-1/2" /> {/* Price */}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-12 flex justify-center">
                        <Skeleton className="h-10 w-48" /> {/* View All Button */}
                    </div>
                </div>
            </section>
        </div>
    );
}
