import { prisma } from "@/lib/db";
import { withImageKitUrl } from "@/lib/utils";
import type { JournalArticle, JournalsResponse } from "@/types/journal";

function getJournalDelegate() {
    return (prisma as any).journal;
}

export async function getJournals(params?: {
    page?: number;
    pageSize?: number;
}): Promise<JournalsResponse> {
    const delegate = getJournalDelegate();
    if (!delegate) return { articles: [], total: 0, page: 1, totalPages: 0 };

    const page = params?.page || 1;
    const pageSize = params?.pageSize || 20;

    try {
        const [journals, total] = await Promise.all([
            delegate.findMany({
                where: { isPublished: true },
                orderBy: { publishedAt: "desc" },
                skip: (page - 1) * pageSize,
                take: pageSize,
                select: {
                    id: true,
                    slug: true,
                    title: true,
                    excerpt: true,
                    category: true,
                    author: true,
                    readTime: true,
                    image: true,
                    publishedAt: true,
                },
            }),
            delegate.count({ where: { isPublished: true } }),
        ]);

        return {
            articles: journals.map((j: any) => ({
                ...j,
                image: j.image ? withImageKitUrl(j.image, "q-90,f-webp") : null,
                publishedAt: j.publishedAt?.toISOString() || null,
            })),
            total,
            page,
            totalPages: Math.ceil(total / pageSize),
        };
    } catch (error) {
        console.error("[getJournals] Error:", error);
        return { articles: [], total: 0, page: 1, totalPages: 0 };
    }
}

export async function getJournalBySlug(slug: string): Promise<JournalArticle | null> {
    const delegate = getJournalDelegate();
    if (!delegate) return null;

    try {
        const journal = await delegate.findUnique({
            where: { slug },
        });
        if (!journal || !journal.isPublished) return null;

        return {
            ...journal,
            image: journal.image ? withImageKitUrl(journal.image, "q-90,f-webp") : null,
            ogImage: journal.ogImage ? withImageKitUrl(journal.ogImage, "q-90,f-webp") : null,
            publishedAt: journal.publishedAt?.toISOString() || null,
        };
    } catch (error) {
        console.error("[getJournalBySlug] Error:", error);
        return null;
    }
}
