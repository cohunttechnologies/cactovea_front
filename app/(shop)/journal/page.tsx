import { getJournals } from "@/lib/queries/journal";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Clock, Calendar } from "lucide-react";

export const revalidate = 60;

export default async function JournalPage() {
    const { articles } = await getJournals();

    if (articles.length === 0) {
        return (
            <div className="bg-[#F8F8F6] min-h-screen pb-20">
                <header className="pt-32 pb-12 px-6 flex flex-col items-center justify-center text-[#1A1A1A] border-b border-[#1A1A1A]/5">
                    <span className="font-serif italic text-lg text-gray-400 mb-2">The Cactovea</span>
                    <h1 className="text-6xl md:text-9xl font-serif font-bold tracking-tighter uppercase mb-6">Journal</h1>
                </header>
                <div className="container mx-auto px-4 max-w-6xl mt-20 text-center">
                    <p className="text-gray-500 text-lg">No articles published yet. Check back soon!</p>
                </div>
            </div>
        );
    }

    const featured = articles[0];
    const split = articles.length > 1 ? articles[1] : null;
    const rest = articles.slice(2);

    // Helper for date formatting
    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return "";
        return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    };

    return (
        <div className="bg-[#F8F8F6] min-h-screen pb-20">
            {/* MASTHEAD */}
            <header className="pt-32 pb-12 px-6 flex flex-col items-center justify-center text-[#1A1A1A] border-b border-[#1A1A1A]/5">
                <span className="font-serif italic text-lg text-gray-400 mb-2">The Cactovea</span>
                <h1 className="text-6xl md:text-9xl font-serif font-bold tracking-tighter uppercase mb-6">Journal</h1>
                <div className="flex items-center gap-6 text-xs font-bold tracking-widest uppercase opacity-60">
                    <span>Curated Stories</span>
                    <span className="w-1 h-1 bg-black rounded-full"></span>
                    <span>{new Date().getFullYear()}</span>
                </div>
            </header>

            <div className="container mx-auto px-4 max-w-6xl mt-20">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-y-24 gap-x-8">

                    {/* FEATURED article - full width 2-column */}
                    <div className="md:col-span-12 relative group">
                        <Link href={`/journal/${featured.slug}`} className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                            <div className="order-2 md:order-1 overflow-hidden rounded-sm">
                                {featured.image && (
                                    <div className="relative w-full h-[60vh]">
                                        <Image
                                            src={featured.image}
                                            alt={featured.title}
                                            fill
                                            className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                                            sizes="(max-width: 768px) 100vw, 50vw"
                                        />
                                    </div>
                                )}
                            </div>
                            <div className="order-1 md:order-2 flex flex-col justify-center pl-0 md:pl-10">
                                {featured.category && (
                                    <span className="text-[#5C7A65] font-bold text-xs uppercase tracking-widest mb-4">{featured.category}</span>
                                )}
                                <h2 className="text-4xl md:text-6xl font-serif font-medium leading-tight mb-6 group-hover:underline decoration-1 underline-offset-8 decoration-[#5C7A65]">{featured.title}</h2>
                                {featured.excerpt && (
                                    <p className="text-gray-500 text-lg mb-8 leading-relaxed max-w-sm">{featured.excerpt}</p>
                                )}
                                <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-wider text-gray-400">
                                    {featured.publishedAt && (
                                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {formatDate(featured.publishedAt)}</span>
                                    )}
                                    {featured.readTime && (
                                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {featured.readTime}</span>
                                    )}
                                </div>
                            </div>
                        </Link>
                    </div>

                    {/* SPLIT article - text left, image right */}
                    {split && (
                        <div className="md:col-span-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-start relative group mb-12">
                            <div className="md:col-span-4 md:col-start-2 pt-12 z-10">
                                <div className="sticky top-32">
                                    {split.category && (
                                        <span className="text-[#5C7A65] font-bold text-xs uppercase tracking-widest mb-4 block">{split.category}</span>
                                    )}
                                    <h2 className="text-4xl font-serif font-medium leading-tight mb-6">{split.title}</h2>
                                    {split.excerpt && <p className="text-gray-500 mb-6">{split.excerpt}</p>}
                                    <Link href={`/journal/${split.slug}`} className="inline-flex items-center gap-2 text-sm font-bold border-b border-black pb-1 group-hover:text-[#5C7A65] group-hover:border-[#5C7A65] transition-colors">
                                        Read Story <ArrowUpRight className="w-4 h-4" />
                                    </Link>
                                </div>
                            </div>
                            <div className="md:col-span-6 md:col-start-7">
                                <Link href={`/journal/${split.slug}`}>
                                    {split.image && (
                                        <div className="relative h-[70vh] w-full overflow-hidden">
                                            <Image src={split.image} alt={split.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
                                        </div>
                                    )}
                                </Link>
                            </div>
                        </div>
                    )}

                    {/* VERTICAL articles - 2 column grid */}
                    {rest.map((article) => (
                        <div key={article.id} className="md:col-span-6 group cursor-pointer">
                            <Link href={`/journal/${article.slug}`}>
                                <div className="overflow-hidden mb-6 relative">
                                    {article.category && (
                                        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 text-[10px] font-bold uppercase tracking-wider z-10">
                                            {article.category}
                                        </div>
                                    )}
                                    {article.image && (
                                        <div className="relative w-full h-125">
                                            <Image src={article.image} alt={article.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
                                        </div>
                                    )}
                                </div>
                                <div className="pr-12">
                                    <div className="flex items-center justify-between border-t border-black/10 pt-4 mb-3">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{formatDate(article.publishedAt)}</span>
                                        <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                    <h3 className="text-2xl font-serif font-medium mb-3 group-hover:text-[#5C7A65] transition-colors">{article.title}</h3>
                                    {article.excerpt && <p className="text-gray-500 text-sm leading-relaxed">{article.excerpt}</p>}
                                </div>
                            </Link>
                        </div>
                    ))}
                </div>
            </div>

            {/* Newsletter section */}
            <section className="mt-32 border-t border-black/5 py-24 bg-white">
                <div className="container mx-auto px-4 text-center max-w-2xl">
                    <h3 className="text-4xl font-serif mb-4">Subscribe to the Journal</h3>
                    <p className="text-gray-500 mb-8">Join our mailing list for weekly edits on sustainable design and slow living.</p>
                    <div className="flex gap-4">
                        <input type="email" placeholder="Email Address" className="flex-1 bg-[#F8F8F6] px-6 py-4 rounded-none focus:outline-none" />
                        <button className="bg-[#1A1A1A] text-white px-8 py-4 font-bold uppercase tracking-wider hover:bg-[#5C7A65] transition-colors">Subscribe</button>
                    </div>
                </div>
            </section>
        </div>
    );
}
