export type JournalArticle = {
    id: string;
    slug: string;
    title: string;
    excerpt: string | null;
    content: string;
    category: string | null;
    author: string | null;
    readTime: string | null;
    image: string | null;
    publishedAt: string | null;
    metaTitle: string | null;
    metaDescription: string | null;
    ogImage: string | null;
};

export type JournalsResponse = {
    articles: JournalArticle[];
    total: number;
    page: number;
    totalPages: number;
};
