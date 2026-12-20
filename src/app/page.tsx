import { Suspense } from "react";

import CategorySection from "@/components/home/CategoriesSection";
import FeaturedListingsSection from "@/components/home/FeatureSection";
import { FeaturedListingsSkeleton } from "@/components/home/FeaturedListingsGrid";
import HeroSection from "@/components/home/HeroSection";
import HowItWorksSection from "@/components/home/HowItsWorksSection";
import SellerCtaSection from "@/components/home/SellerCTASection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import WhyChooseSection from "@/components/home/WhyChooseSection";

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
      <WhyChooseSection />
      <TestimonialsSection />
      <SellerCtaSection />
    </>
  );
}
