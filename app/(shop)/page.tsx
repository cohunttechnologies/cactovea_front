import CollectionGrid from "@/components/CollectionGrid";
import TrendingSlider from "@/components/TrendingSlider";
import ProcessStory from "@/components/ProcessStory";
import Spotlight from "@/components/Spotlight";
import InstagramGrid from "@/components/InstagramGrid";
import HomeFirstFold from "@/components/HomeFirstFold";
import CategoryShowcase from "@/components/CategoryShowcase";
import IconicCollections from "@/components/IconicCollections";

export default function Home() {
  return (
    <div>
      <HomeFirstFold />
      <CategoryShowcase />
      <IconicCollections />
      <ProcessStory />
      <Spotlight />
      <InstagramGrid />
    </div>
  );
}
