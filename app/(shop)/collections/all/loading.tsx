export default function CollectionLoading() {
    return (
        <div className="bg-white min-h-screen pt-4 md:pt-0 pb-4 animate-pulse">
            <div className="h-4 md:h-8 w-full bg-white" />

            {/* Sticky Header skeleton */}
            <div className="border-b border-gray-100 bg-white">
                <div className="container mx-auto px-4 md:px-8">

                    {/* Mobile */}
                    <div className="md:hidden py-2.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                            <div className="h-5 w-44 bg-gray-200 rounded" />
                            <div className="h-6 w-16 bg-gray-100 rounded-full" />
                        </div>
                        <div className="flex gap-2">
                            <div className="flex-1 h-8 bg-gray-200 rounded-full" />
                            <div className="flex-1 h-8 bg-gray-100 rounded-full" />
                        </div>
                    </div>

                    {/* Desktop */}
                    <div className="hidden md:flex flex-col gap-1.5 py-5">
                        {/* Eyebrow label */}
                        <div className="h-3 w-20 bg-gray-100 rounded" />
                        {/* Title row */}
                        <div className="flex items-center justify-between gap-6">
                            <div className="flex items-center gap-3">
                                <div className="h-9 w-72 bg-gray-200 rounded" />
                                <div className="h-6 w-16 bg-gray-100 rounded-full" />
                            </div>
                            {/* Sort bordered button */}
                            <div className="h-9 w-48 bg-gray-100 rounded-lg border border-gray-200" />
                        </div>
                    </div>

                </div>
            </div>

            <div className="container mx-auto px-4 md:px-8 mt-8">
                <div className="flex flex-col md:flex-row items-start gap-8">

                    {/* Sidebar skeleton — desktop only */}
                    <div className="hidden md:block w-64 shrink-0 space-y-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="space-y-3">
                                <div className="h-4 w-24 bg-gray-200 rounded" />
                                {[1, 2, 3, 4].map(j => (
                                    <div key={j} className="h-4 w-40 bg-gray-100 rounded" />
                                ))}
                            </div>
                        ))}
                    </div>

                    {/* Product grid skeleton */}
                    <div className="w-full grid grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-6 md:gap-x-6 md:gap-y-10">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="flex flex-col gap-3">
                                {/* Product image */}
                                <div className="w-full aspect-[3/4] bg-gray-200 rounded-sm" />
                                {/* Product name */}
                                <div className="h-5 w-3/4 bg-gray-200 rounded mx-auto" />
                                {/* Price */}
                                <div className="h-4 w-1/3 bg-gray-100 rounded mx-auto" />
                            </div>
                        ))}
                    </div>

                </div>
            </div>
        </div>
    );
}
