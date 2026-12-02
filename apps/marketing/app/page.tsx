import { Suspense } from "react";
import { TileGrid, TileSpacerRow } from "@uprevit/ui/components/common/TileGrid";
import MarketingHeader from "@/features/marketing/marketing-header";
import HeroSection from "@/features/marketing/landing-page/HeroSection";
import StandardsSection from "@/features/marketing/landing-page/StandardsSection";
import ProblemSection from "@/features/marketing/landing-page/ProblemSection";
import SolutionSection from "@/features/marketing/landing-page/SolutionSection";
import HowItWorksSection from "@/features/marketing/landing-page/HowItWorksSection";
import FeaturesSection from "@/features/marketing/landing-page/FeaturesSection";
import RedlinesSection from "@/features/marketing/landing-page/RedlinesSection";
import ReportsSection from "@/features/marketing/landing-page/ReportsSection";
import GovernanceSection from "@/features/marketing/landing-page/GovernanceSection";
import FAQSection from "@/features/marketing/landing-page/FAQSection";
import CTASection from "@/features/marketing/landing-page/CTASection";
import FooterSection from "@/features/marketing/landing-page/FooterSection";

export default function Home() {
  return (
    <TileGrid>
      <MarketingHeader inTileGrid />
      <TileSpacerRow />
      <main id="main-content" className="contents">
        <HeroSection />
        <TileSpacerRow />
        <Suspense>
          <StandardsSection />
        </Suspense>
        <TileSpacerRow />
        <Suspense>
          <ProblemSection />
        </Suspense>
        <TileSpacerRow />
        <Suspense>
          <SolutionSection />
        </Suspense>
        <TileSpacerRow />
        <Suspense>
          <HowItWorksSection />
        </Suspense>
        <TileSpacerRow />
        <Suspense>
          <FeaturesSection />
        </Suspense>
        <TileSpacerRow />
        <Suspense>
          <RedlinesSection />
        </Suspense>
        <TileSpacerRow />
        <Suspense>
          <ReportsSection />
        </Suspense>
        <TileSpacerRow />
        <Suspense>
          <GovernanceSection />
        </Suspense>
        <TileSpacerRow />
        <Suspense>
          <FAQSection />
        </Suspense>
        <TileSpacerRow />
        <Suspense>
          <CTASection />
        </Suspense>
      </main>
      <Suspense>
        <FooterSection inTileGrid />
      </Suspense>
    </TileGrid>
  );
}
