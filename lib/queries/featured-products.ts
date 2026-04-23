import { prisma } from "@/lib/db";
import { withImageKitUrl } from "@/lib/utils";

export type FeaturedProductItem = {
  id: string;
  name: string;
  price: string;
  tag: string;
  image: string;
};

export async function getFeaturedProducts(): Promise<FeaturedProductItem[]> {
  try {
    const featuredDelegate = (prisma as any).featuredProduct;
    if (!featuredDelegate) return [];

    const featured = await featuredDelegate.findMany({
      orderBy: { position: "asc" },
      include: {
        product: {
          select: {
            name: true,
            slug: true,
            basePrice: true,
            category: { select: { name: true } },
            images: {
              take: 1,
              select: { url: true },
            },
            variants: {
              take: 1,
              select: { price: true },
            },
          },
        },
        variant: {
          select: {
            colorName: true,
            price: true,
            images: {
              take: 1,
              select: { url: true },
            },
          },
        },
      },
    });

    return featured.map((item: any) => {
      const rawUrl = item.variant?.images?.[0]?.url || item.product?.images?.[0]?.url || "";
      const image = withImageKitUrl(rawUrl, "q-90,f-webp");
      const price = item.variant?.price || item.product?.variants?.[0]?.price || item.product?.basePrice || 0;

      return {
        id: item.product?.slug || "",
        name: item.product?.name || "",
        price: `₹${Number(price).toLocaleString("en-IN")}`,
        tag: item.product?.category?.name || "Featured",
        image,
      };
    });
  } catch {
    return [];
  }
}
