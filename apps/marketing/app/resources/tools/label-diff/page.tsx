import { JsonLd } from "@/components/JsonLd";
import { TileGrid, TileSpacerRow } from "@uprevit/ui/components/common/TileGrid";
import CTASection from "@/features/marketing/landing-page/CTASection";
import FooterSection from "@/features/marketing/landing-page/FooterSection";
import MarketingHeader from "@/features/marketing/marketing-header";
import LabelDiffPage from "@/features/resources/tools/label-diff/LabelDiffPage";
import { pageMetadata, siteUrl } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Label Diff — Free Visual Label Comparison Tool",
  "Compare two medical device label proofs (PDF, PNG, JPG, WebP) pixel-by-pixel with auto-alignment, title-block crop, and PDF text diffing—100% locally in your browser.",
  "/resources/tools/label-diff",
  true,
);

const labelDiffAppLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Uprevit Label Diff",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web Browser",
  url: `${siteUrl}/resources/tools/label-diff`,
  description:
    "Free browser-only visual and text comparison workbench for digital medical device label proofs.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function LabelDiffRoutePage() {
  return (
    <TileGrid>
      <JsonLd data={labelDiffAppLd} />
      <MarketingHeader inTileGrid />
      <TileSpacerRow />
      <main id="main-content" className="contents">
        <LabelDiffPage />
        <CTASection
          title="Need traceable redlines"
          mutedTitle="across every product revision?"
          description="Uprevit connects artwork diffs, regulatory reviews, structured product data, and audit-ready release packages in one workspace."
          primaryCta={{
            label: "Book a demo",
            href: "/contact?topic=demo",
            dataAttr: "label-diff-cta-book-demo",
          }}
          secondaryCta={{
            label: "Explore the platform",
            href: "/platform/overview",
            dataAttr: "label-diff-cta-platform",
          }}
        />
      </main>
      <FooterSection inTileGrid />
    </TileGrid>
  );
}
