import { getJournalBySlug, getJournals } from "@/lib/queries/journal";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const article = await getJournalBySlug(slug);
    if (!article) return { title: "Article Not Found" };

    return {
        title: article.metaTitle || article.title,
        description: article.metaDescription || article.excerpt || `Read ${article.title} on the Cactovea Journal.`,
        openGraph: {
            images: article.ogImage || article.image ? [{ url: (article.ogImage || article.image)! }] : [],
            type: "article",
            publishedTime: article.publishedAt || undefined,
        },
        alternates: { canonical: `/journal/${slug}` },
    };
}

export default async function JournalDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const article = await getJournalBySlug(slug);

    if (!article) notFound();

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return "";
        return new Date(dateStr).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    };

    // Get related articles (same category, exclude current)
    const { articles: allArticles } = await getJournals({ pageSize: 4 });
    const related = allArticles.filter(a => a.id !== article.id).slice(0, 2);

    // BlogPosting JSON-LD
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: article.title,
        description: article.excerpt || article.metaDescription,
        image: article.image || article.ogImage,
        datePublished: article.publishedAt,
        author: article.author ? { "@type": "Person", name: article.author } : { "@type": "Organization", name: "Cactovea" },
        publisher: {
            "@type": "Organization",
            name: "Cactovea",
            url: "https://cactovea.com",
        },
        mainEntityOfPage: {
            "@type": "WebPage",
            "@id": `https://cactovea.com/journal/${slug}`,
        },
    };

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

            <article className="bg-[#FAFAF9] min-h-screen overflow-x-hidden">

                {/* Hero Section */}
                {article.image ? (
                    <div className="relative w-full h-[90vh]">
                        <Image
                            src={article.image}
                            alt={article.title}
                            fill
                            priority
                            className="object-cover"
                            sizes="100vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />

                        {/* Overlay Content */}
                        <div className="absolute inset-0 flex flex-col justify-end">
                            <div className="container mx-auto px-6 max-w-5xl pb-20 md:pb-32 flex flex-col items-center text-center">
                                <div className="flex flex-col items-center gap-4 mb-8 animate-fade-in-up">
                                    {article.category && (
                                        <span className="text-white/95 text-[10px] font-bold uppercase tracking-[0.25em] bg-white/10 backdrop-blur-md px-4 py-2 border border-white/20 rounded-full shadow-sm">
                                            {article.category}
                                        </span>
                                    )}
                                </div>
                                <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-medium text-white leading-[1.05] mb-8 drop-shadow-2xl animate-fade-in-up delay-100">
                                    {article.title}
                                </h1>
                                <div className="flex flex-wrap items-center justify-center gap-6 text-white/80 text-sm font-medium animate-fade-in-up delay-200">
                                    {article.author && (
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-serif text-xs">
                                                {article.author.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="tracking-wide">By {article.author}</span>
                                        </div>
                                    )}
                                    <span className="w-1 h-1 bg-white/40 rounded-full" />
                                    {article.publishedAt && (
                                        <span className="tracking-wide">{formatDate(article.publishedAt)}</span>
                                    )}
                                    {article.readTime && (
                                        <>
                                            <span className="w-1 h-1 bg-white/40 rounded-full" />
                                            <span className="tracking-wide">{article.readTime}</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* No-image header */
                    <div className="bg-[#F4F4F2] pt-40 pb-24 border-b border-[#E5E5E0]">
                        <div className="container mx-auto px-6 max-w-4xl text-center">
                            <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
                                {article.category && (
                                    <span className="text-[#5C7A65] text-[11px] font-bold uppercase tracking-[0.2em] px-4 py-1.5 border border-[#5C7A65]/20 rounded-full">
                                        {article.category}
                                    </span>
                                )}
                                {article.publishedAt && (
                                    <span className="text-gray-500 text-sm tracking-wide">{formatDate(article.publishedAt)}</span>
                                )}
                            </div>
                            <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-medium text-[#1A1A1A] leading-[1.1] mb-8">
                                {article.title}
                            </h1>
                            {article.author && (
                                <p className="text-gray-600 text-lg font-medium">By {article.author}</p>
                            )}
                        </div>
                    </div>
                )}

                {/* Excerpt / Lead */}
                {article.excerpt && (
                    <div className="relative z-10 w-full px-6 -mt-10">
                        <div className="max-w-3xl mx-auto bg-white p-8 md:p-12 shadow-xl rounded-sm border border-gray-100">
                            <p className="text-xl md:text-2xl font-serif text-[#2C2C2C] leading-relaxed italic text-center opacity-90">
                                "{article.excerpt}"
                            </p>
                        </div>
                    </div>
                )}

                {/* Article Body */}
                <div className="w-full px-6 py-16 md:py-24">
                    <div className="max-w-3xl mx-auto">
                        <div
                            className="prose prose-lg md:prose-xl max-w-none w-full break-words whitespace-normal text-[#2D2D2D]
                                prose-p:leading-[2] prose-p:mb-8 prose-p:text-[18px] md:prose-p:text-[20px] prose-p:font-light
                                prose-headings:font-serif prose-headings:text-[#1A1A1A] prose-headings:font-medium
                                prose-h2:text-3xl md:prose-h2:text-4xl prose-h2:mt-20 prose-h2:mb-8 prose-h2:tracking-tight
                                prose-h3:text-2xl md:prose-h3:text-3xl prose-h3:mt-12 prose-h3:mb-6
                                prose-a:text-[#5C7A65] prose-a:underline-offset-8 prose-a:decoration-1 prose-a:decoration-[#5C7A65]/40 hover:prose-a:decoration-[#5C7A65] prose-a:transition-all
                                prose-img:rounded-sm prose-img:shadow-xl prose-img:my-16
                                prose-blockquote:border-l-[4px] prose-blockquote:border-[#5C7A65] prose-blockquote:pl-10
                                prose-blockquote:italic prose-blockquote:font-serif prose-blockquote:text-2xl md:prose-blockquote:text-3xl prose-blockquote:text-[#2A2A2A] prose-blockquote:my-16 prose-blockquote:leading-snug
                                prose-strong:text-[#1A1A1A] prose-strong:font-semibold
                                prose-ul:my-10 prose-ol:my-10 prose-li:text-[18px] md:prose-li:text-[20px] prose-li:marker:text-[#5C7A65]"
                            dangerouslySetInnerHTML={{ __html: article.content }}
                        />
                    </div>
                </div>

                {/* Author Card + Share */}
                <div className="w-full px-6 pb-20">
                    <div className="max-w-4xl mx-auto border-t border-gray-200 py-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
                        <div className="flex items-center gap-5">
                            <div className="w-16 h-16 rounded-full bg-[#1A1A1A] flex items-center justify-center text-white font-serif text-2xl shadow-md">
                                {article.author ? article.author.charAt(0).toUpperCase() : "C"}
                            </div>
                            <div>
                                <p className="font-serif font-medium text-[#1A1A1A] text-xl mb-1">{article.author || "Cactovea"}</p>
                                <p className="text-sm text-gray-500 tracking-wide uppercase">Cactovea Journal Contributor</p>
                            </div>
                        </div>
                        <Link
                            href="/journal"
                            className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.15em] text-[#1A1A1A] hover:text-[#5C7A65] transition-colors group px-6 py-3 border border-gray-200 hover:border-[#5C7A65] rounded-full"
                        >
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            Back to Journal
                        </Link>
                    </div>
                </div>

                {/* Related Articles */}
                {related.length > 0 && (
                    <section className="bg-[#F4F4F2] py-24 md:py-32 border-t border-[#E5E5E0]">
                        <div className="container mx-auto px-6 max-w-7xl">
                            <div className="flex items-end justify-between mb-16 px-2">
                                <div>
                                    <span className="block text-[#5C7A65] text-[11px] font-bold uppercase tracking-[0.2em] mb-4">More to Explore</span>
                                    <h2 className="text-4xl md:text-5xl font-serif font-medium text-[#1A1A1A]">Continue Reading</h2>
                                </div>
                                <Link href="/journal" className="text-xs font-bold uppercase tracking-[0.15em] text-[#1A1A1A] hover:text-[#5C7A65] transition-colors hidden md:flex items-center gap-2 border-b border-transparent hover:border-[#5C7A65] pb-1">
                                    View All Articles <ArrowUpRight className="w-4 h-4" />
                                </Link>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                {related.map((item) => (
                                    <Link key={item.id} href={`/journal/${item.slug}`} className="group block h-full">
                                        <div className="flex flex-col h-full bg-white p-6 shadow-sm hover:shadow-xl transition-all duration-500 ease-out border border-transparent hover:border-gray-100 rounded-lg">
                                            {item.image && (
                                                <div className="relative w-full aspect-[16/9] mb-8 overflow-hidden rounded-md bg-gray-100">
                                                    <Image
                                                        src={item.image}
                                                        alt={item.title}
                                                        fill
                                                        className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                                        sizes="(max-width: 768px) 100vw, 50vw"
                                                    />
                                                    {item.category && (
                                                        <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-[#1A1A1A] text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-sm shadow-sm">
                                                            {item.category}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                            <div className="flex flex-col flex-grow">
                                                <h3 className="text-2xl md:text-3xl font-serif font-medium leading-tight mb-4 text-[#1A1A1A] group-hover:text-[#5C7A65] transition-colors">
                                                    {item.title}
                                                </h3>
                                                {item.excerpt && (
                                                    <p className="text-gray-500 text-base leading-relaxed line-clamp-3 mb-6 flex-grow">{item.excerpt}</p>
                                                )}
                                                <div className="mt-auto pt-6 border-t border-gray-100 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-400">
                                                    <div className="flex items-center gap-3">
                                                        {item.publishedAt && <span>{formatDate(item.publishedAt)}</span>}
                                                        {item.readTime && (
                                                            <>
                                                                <span className="w-1 h-1 bg-gray-300 rounded-full" />
                                                                <span>{item.readTime}</span>
                                                            </>
                                                        )}
                                                    </div>
                                                    <span className="group-hover:text-[#5C7A65] transition-colors flex items-center gap-1">
                                                        Read Story <ArrowUpRight className="w-3 h-3" />
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </section>
                )}
            </article>
        </>
    );
}
