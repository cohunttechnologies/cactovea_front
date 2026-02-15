import CollectionGrid from "@/components/CollectionGrid";
import TrendingSlider from "@/components/TrendingSlider";
import ProcessStory from "@/components/ProcessStory";
import Spotlight from "@/components/Spotlight";
import InstagramGrid from "@/components/InstagramGrid";
import HomeFirstFold from "@/components/HomeFirstFold";
import CategoryShowcase from "@/components/CategoryShowcase";
import IconicCollections from "@/components/IconicCollections";
import { getFeaturedProducts } from "@/lib/queries/featured-products";

export const revalidate = 60;

export default async function Home() {
  const featuredProducts = await getFeaturedProducts();

  return (
    <div>
      <HomeFirstFold featuredProducts={featuredProducts} />
      <CategoryShowcase />
      <IconicCollections />
      <ProcessStory />
      <Spotlight />
      <InstagramGrid />
    </div>
  );
}
