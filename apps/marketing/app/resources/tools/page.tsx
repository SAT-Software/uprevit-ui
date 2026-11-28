import { JsonLd } from "@/components/JsonLd";
import { TileGrid, TileSpacerRow } from "@/components/TileGrid";
import CTASection from "@/features/marketing/landing-page/CTASection";
import FooterSection from "@/features/marketing/landing-page/FooterSection";
import MarketingHeader from "@/features/marketing/marketing-header";
import FreeToolsSection from "@/features/resources/tools/FreeToolsSection";
import { pageMetadata, siteUrl } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Free Tools for Labeling Teams",
  "Fast, browser-only utilities for medical device regulatory, quality, and artwork teams. Compare label proofs visually with zero uploads.",
  "/resources/tools",
  true,
);

const toolsCollectionLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Uprevit Free Tools for Labeling Teams",
  url: `${siteUrl}/resources/tools`,
  description:
    "Browser-native utilities built for medical device regulatory, quality, and artwork teams.",
  mainEntity: {
    "@type": "ItemList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        url: `${siteUrl}/resources/tools/label-diff`,
        name: "Label Diff — Visual Label Proof Comparator",
      },
    ],
  },
};

export default function FreeToolsPage() {
  return (
    <TileGrid>
      <JsonLd data={toolsCollectionLd} />
      <MarketingHeader inTileGrid />
      <TileSpacerRow />
      <main id="main-content" className="contents">
        <FreeToolsSection />
        <CTASection
          title="Move beyond one-off checks"
          mutedTitle="to governed label releases."
          description="Bring one product. We'll set it up live, run it through review with redlines and export the release package on the call."
          primaryCta={{
            label: "Book a demo",
            href: "/contact?topic=demo",
            dataAttr: "tools-cta-book-demo",
          }}
          secondaryCta={{
            label: "Explore the platform",
            href: "/platform/overview",
            dataAttr: "tools-cta-platform",
          }}
        />
      </main>
      <FooterSection inTileGrid />
    </TileGrid>
  );
}
