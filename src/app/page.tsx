import CategorySection from "@/components/home/CategoriesSection";
import FeaturedListingsSection from "@/components/home/FeatureSection";
import HeroSection from "@/components/home/HeroSection";
import HowItWorksSection from "@/components/home/HowItsWorksSection";
import SellerCtaSection from "@/components/home/SellerCTASection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <CategorySection />
      <FeaturedListingsSection />
      <HowItWorksSection />
      <SellerCtaSection />
      
    </>
  );
}
