import CollectionGrid from "@/components/CollectionGrid";
import TrendingSlider from "@/components/TrendingSlider";
import ProcessStory from "@/components/ProcessStory";
import Spotlight from "@/components/Spotlight";
import InstagramGrid from "@/components/InstagramGrid";
import HomeFirstFold from "@/components/HomeFirstFold";
import CategoryShowcase from "@/components/CategoryShowcase";
import IconicCollections from "@/components/IconicCollections";
import { getFeaturedProducts } from "@/lib/queries/featured-products";
import { getPageSeo } from "@/lib/queries/seo";
import type { Metadata } from "next";
import ProductLaunch from "@/components/ProductLaunch";
import ComingSoonSlider from "@/components/ComingSoonSlider";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo("home");
  return {
    title: seo?.metaTitle || "Shop Premium Cactus Leather Bags - Sustainable Luxury",
    description: seo?.metaDescription || "Discover Cactovea's handcrafted cactus leather bags. 100% vegan, sustainable luxury totes, satchels & accessories. Free shipping above ₹2,499.",
    openGraph: seo?.ogImage ? { images: [{ url: seo.ogImage }] } : undefined,
    alternates: { canonical: "/" },
  };
}

export default async function Home() {
  const featuredProducts = await getFeaturedProducts();

  return (
    <div>
      <HomeFirstFold featuredProducts={featuredProducts} />
      {/* <CategoryShowcase /> */}
      {/* <IconicCollections /> */}
      <ProductLaunch />
      <ComingSoonSlider />
      <ProcessStory />
      {/* <Spotlight /> */}
      <InstagramGrid />
    </div>
  );
}
