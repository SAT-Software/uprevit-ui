import { pageMetadata, siteUrl } from "@/lib/metadata";
import { JsonLd } from "@/components/JsonLd";
import { TileGrid, TileSpacerRow } from "@/components/TileGrid";
import MarketingHeader from "@/features/marketing/marketing-header";
import CTASection from "@/features/marketing/landing-page/CTASection";
import FooterSection from "@/features/marketing/landing-page/FooterSection";
import TemplatesSection from "@/features/resources/templates/TemplatesSection";

export const metadata = pageMetadata(
  "Medical Device Labeling Templates",
  "Ungated, audit-ready checklists and Excel workbooks built for FDA QMSR, EU MDR, and ISO 13485 medical device labeling reviews.",
  "/resources/templates",
  true,
);

const templatesSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Medical Device Labeling Templates",
  description:
    "Ungated, audit-ready checklists and Excel workbooks built for FDA QMSR, EU MDR, and ISO 13485 medical device labeling reviews.",
  url: `${siteUrl}/resources/templates`,
  publisher: {
    "@type": "Organization",
    name: "Uprevit",
    url: siteUrl,
  },
};

export default function TemplatesPage() {
  return (
    <TileGrid>
      <JsonLd data={templatesSchema} />
      <MarketingHeader inTileGrid />
      <TileSpacerRow />
      <main id="main-content" className="contents">
        <TemplatesSection />
        <CTASection
          title="See your own labels"
          mutedTitle="in Uprevit."
          description="Bring one product. We'll set it up live, run it through review and export the release on the call."
          primaryCta={{
            label: "Book a demo",
            href: "/contact?topic=demo",
            dataAttr: "templates-cta-book-demo",
          }}
          secondaryCta={{
            label: "Explore the platform",
            href: "/platform/overview",
            dataAttr: "templates-cta-platform",
          }}
        />
      </main>
      <FooterSection inTileGrid />
    </TileGrid>
  );
}
