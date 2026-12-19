import { Suspense } from "react";

import CategorySection from "@/components/home/CategoriesSection";
import FeaturedListingsSection from "@/components/home/FeatureSection";
import { FeaturedListingsSkeleton } from "@/components/home/FeaturedListingsGrid";
import HeroSection from "@/components/home/HeroSection";
import HowItWorksSection from "@/components/home/HowItsWorksSection";
import SellerCtaSection from "@/components/home/SellerCTASection";

// Featured listings are live data, so render the home page on each request.
export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <HeroSection />
      <CategorySection />
      <Suspense fallback={<FeaturedListingsSkeleton />}>
        <FeaturedListingsSection />
      </Suspense>
      <HowItWorksSection />
      <SellerCtaSection />
    </>
  );
}
