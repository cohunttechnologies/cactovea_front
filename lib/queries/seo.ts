import { prisma } from "@/lib/db";

type SeoData = {
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
  siteName?: string;
  twitterHandle?: string;
};

const siteSettingDelegate = (prisma as any).siteSetting;

export async function getPageSeo(key: string): Promise<SeoData | null> {
  if (!siteSettingDelegate) return null;
  try {
    const setting = await siteSettingDelegate.findUnique({
      where: { key },
    });
    return setting?.value as SeoData | null;
  } catch {
    return null;
  }
}

export async function getGlobalSeo(): Promise<SeoData | null> {
  return getPageSeo("global");
}
