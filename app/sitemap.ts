import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

const BASE_URL = "https://cactovea.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${BASE_URL}/collections/all`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/collections/office`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/categories`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE_URL}/corporate`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/journal`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${BASE_URL}/offers`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${BASE_URL}/policies/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/policies/terms`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/policies/shipping`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/policies/returns`, changeFrequency: "yearly", priority: 0.3 },
  ];

  // Dynamic products
  let productPages: MetadataRoute.Sitemap = [];
  try {
    const productDelegate = (prisma as any).product;
    if (productDelegate) {
      const products = await productDelegate.findMany({
        select: { slug: true, updatedAt: true },
      });
      productPages = products.map((p: any) => ({
        url: `${BASE_URL}/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      }));
    }
  } catch {}

  // Dynamic categories
  let categoryPages: MetadataRoute.Sitemap = [];
  try {
    const categoryDelegate = (prisma as any).category;
    if (categoryDelegate) {
      const categories = await categoryDelegate.findMany({
        select: { slug: true, updatedAt: true },
      });
      categoryPages = categories.map((c: any) => ({
        url: `${BASE_URL}/collections/${c.slug}`,
        lastModified: c.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      }));
    }
  } catch {}

  // Dynamic journal articles
  let journalPages: MetadataRoute.Sitemap = [];
  try {
    const journalDelegate = (prisma as any).journal;
    if (journalDelegate) {
      const articles = await journalDelegate.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      });
      journalPages = articles.map((a: any) => ({
        url: `${BASE_URL}/journal/${a.slug}`,
        lastModified: a.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }));
    }
  } catch {}

  return [...staticPages, ...productPages, ...categoryPages, ...journalPages];
}
