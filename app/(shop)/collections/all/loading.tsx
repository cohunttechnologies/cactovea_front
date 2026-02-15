export default function CollectionLoading() {
    return (
        <div className="bg-white min-h-screen pt-4 md:pt-0 pb-4 animate-pulse">
            <div className="h-4 md:h-8 w-full bg-white" />

            {/* Header skeleton */}
            <div className="container mx-auto px-4 md:px-8 py-4">
                <div className="flex items-baseline gap-2">
                    <div className="h-8 w-64 bg-gray-200 rounded" />
                    <div className="h-4 w-32 bg-gray-100 rounded" />
                </div>
            </div>

            <div className="container mx-auto px-4 md:px-8">
                <div className="flex flex-col md:flex-row items-start gap-8 mt-8">
                    {/* Sidebar skeleton */}
                    <div className="hidden md:block w-64 flex-shrink-0 space-y-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="space-y-3">
                                <div className="h-4 w-24 bg-gray-200 rounded" />
                                {[1, 2, 3, 4].map(j => (
                                    <div key={j} className="h-4 w-40 bg-gray-100 rounded" />
                                ))}
                            </div>
                        ))}
                    </div>

                    {/* Grid skeleton */}
                    <div className="flex-1 grid grid-cols-2 lg:grid-cols-3 gap-x-3 gap-y-6 md:gap-x-6 md:gap-y-10">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="flex flex-col gap-3">
                                <div className="aspect-3/4 w-full bg-gray-200 rounded-sm" />
                                <div className="h-5 w-3/4 bg-gray-200 rounded mx-auto" />
                                <div className="h-4 w-1/2 bg-gray-100 rounded mx-auto" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
