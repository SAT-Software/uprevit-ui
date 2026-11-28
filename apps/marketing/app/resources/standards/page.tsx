import { JsonLd } from "@/components/JsonLd";
import { TileGrid, TileSpacerRow } from "@/components/TileGrid";
import CTASection from "@/features/marketing/landing-page/CTASection";
import FooterSection from "@/features/marketing/landing-page/FooterSection";
import MarketingHeader from "@/features/marketing/marketing-header";
import StandardsGlossarySection, {
  type StandardCardSummary,
} from "@/features/resources/standards/StandardsGlossarySection";
import {
  STANDARDS_DATA,
  STANDARDS_DISCLAIMER,
} from "@/features/resources/standards/standards-data";
import { pageMetadata, siteUrl } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Medical Device Labeling Standards Glossary",
  "Country-by-country medical device labeling, IFU, UDI, and language requirements across 15 major jurisdictions and 10 international ISO/IEC standards.",
  "/resources/standards",
  true,
);

const STANDARD_SUMMARIES: StandardCardSummary[] = STANDARDS_DATA.map((item) => ({
  slug: item.slug,
  title: item.title,
  code: item.code,
  jurisdiction: item.jurisdiction,
  countryCode: item.countryCode,
  region: item.region,
  type: item.type,
  authority: item.authority,
  authorityShort: item.authorityShort,
  statusBadge: item.statusBadge,
  statusTone: item.statusTone,
  summary: item.summary,
  udiStatusShort: item.udiStatusShort,
  languageShort: item.languageShort,
  eifuShort: item.eifuShort,
}));

export default function StandardsGlossaryPage() {
  const url = `${siteUrl}/resources/standards`;

  return (
    <TileGrid>
      <MarketingHeader inTileGrid />
      <TileSpacerRow />
      <main id="main-content" className="contents">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "@id": `${url}#collection`,
            url,
            name: "Medical Device Labeling Standards Glossary",
            description:
              "Country-by-country medical device labeling, IFU, UDI, and language requirements across 15 major jurisdictions and 10 international standards.",
            publisher: { "@id": `${siteUrl}/#organization` },
            numberOfItems: STANDARDS_DATA.length,
          }}
        />
        <StandardsGlossarySection
          standards={STANDARD_SUMMARIES}
          disclaimer={STANDARDS_DISCLAIMER}
        />
        <CTASection
          title="Keep every market label"
          mutedTitle="audit-ready in one place."
          description="Track country-specific labeling data, UDI records, redlines, and approvals across every release in a live demo tailored to your products."
          primaryCta={{
            label: "Book a demo",
            href: "/contact?topic=demo",
            dataAttr: "standards-glossary-cta-book-demo",
          }}
          secondaryCta={{
            label: "Explore the platform",
            href: "/platform/overview",
            dataAttr: "standards-glossary-cta-platform",
          }}
        />
      </main>
      <FooterSection inTileGrid />
    </TileGrid>
  );
}
