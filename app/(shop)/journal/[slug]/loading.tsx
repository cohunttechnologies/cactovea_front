import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
    return (
        <div className="bg-[#FAFAF9] min-h-screen animate-pulse">
            {/* Hero Skeleton */}
            <div className="relative w-full h-[90vh] bg-gray-200">
                <div className="absolute inset-0 flex flex-col justify-end pb-20 md:pb-32 px-6">
                    <div className="container mx-auto max-w-5xl flex flex-col items-center gap-6">
                        {/* Category Tag */}
                        <Skeleton className="h-6 w-24 rounded-full bg-gray-300" />

                        {/* Title */}
                        <Skeleton className="h-16 w-3/4 max-w-2xl bg-gray-300" />
                        <Skeleton className="h-16 w-1/2 max-w-lg bg-gray-300 hidden md:block" />

                        {/* Metadata */}
                        <div className="flex items-center gap-4 mt-2">
                            <Skeleton className="h-8 w-8 rounded-full bg-gray-300" />
                            <Skeleton className="h-4 w-32 bg-gray-300" />
                            <Skeleton className="h-4 w-24 bg-gray-300" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Skeleton */}
            <div className="w-full px-6 py-16 md:py-24">
                <div className="max-w-3xl mx-auto space-y-6">
                    {/* Paragraphs */}
                    <div className="space-y-4">
                        <Skeleton className="h-6 w-full bg-gray-200" />
                        <Skeleton className="h-6 w-[95%] bg-gray-200" />
                        <Skeleton className="h-6 w-[90%] bg-gray-200" />
                        <Skeleton className="h-6 w-[98%] bg-gray-200" />
                    </div>

                    {/* Image Placeholder */}
                    <Skeleton className="h-64 w-full rounded-sm bg-gray-200 my-10" />

                    {/* More Paragraphs */}
                    <div className="space-y-4">
                        <Skeleton className="h-6 w-full bg-gray-200" />
                        <Skeleton className="h-6 w-[92%] bg-gray-200" />
                        <Skeleton className="h-6 w-[96%] bg-gray-200" />
                    </div>
                </div>
            </div>

            {/* Related Articles Skeleton */}
            <div className="py-24 border-t border-gray-200">
                <div className="container mx-auto px-6 max-w-7xl">
                    <Skeleton className="h-10 w-48 mb-12 bg-gray-200" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        {[1, 2].map((i) => (
                            <div key={i} className="space-y-4">
                                <Skeleton className="w-full aspect-[16/9] rounded-md bg-gray-200" />
                                <Skeleton className="h-8 w-3/4 bg-gray-200" />
                                <Skeleton className="h-4 w-1/2 bg-gray-200" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
