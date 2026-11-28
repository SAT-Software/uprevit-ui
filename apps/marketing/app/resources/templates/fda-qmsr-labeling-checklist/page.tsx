import { pageMetadata, siteUrl } from "@/lib/metadata";
import { JsonLd } from "@/components/JsonLd";
import { TileGrid, TileSpacerRow } from "@/components/TileGrid";
import MarketingHeader from "@/features/marketing/marketing-header";
import CTASection from "@/features/marketing/landing-page/CTASection";
import FooterSection from "@/features/marketing/landing-page/FooterSection";
import QmsrChecklistPage from "@/features/resources/templates/QmsrChecklistPage";
import { QMSR_WORKBOOK_HREF } from "@/features/resources/templates/qmsr-checklist-data";

export const metadata = pageMetadata(
  "FDA QMSR Labeling & Packaging Checklist (21 CFR 820.45)",
  "Free 20-point FDA QMSR medical device labeling and packaging audit checklist aligned to 21 CFR 820.45, 820.35, Part 801/830, and ISO 13485:2016. Preview online or download the .xlsx workbook.",
  "/resources/templates/fda-qmsr-labeling-checklist",
  true,
);

const checklistSchema = {
  "@context": "https://schema.org",
  "@type": "DigitalDocument",
  name: "FDA QMSR Labeling & Packaging Checklist",
  description:
    "20-point pre-audit readiness workbook aligned to 21 CFR 820.45, 21 CFR 820.35, Parts 801/809/830, ISO 13485:2016, and FDA Compliance Program 7382.850.",
  url: `${siteUrl}/resources/templates/fda-qmsr-labeling-checklist`,
  encodingFormat:
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  contentUrl: `${siteUrl}${QMSR_WORKBOOK_HREF}`,
  publisher: {
    "@type": "Organization",
    name: "Uprevit",
    url: siteUrl,
  },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Resources",
      item: `${siteUrl}/resources`,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Templates",
      item: `${siteUrl}/resources/templates`,
    },
    {
      "@type": "ListItem",
      position: 3,
      name: "FDA QMSR Labeling & Packaging Checklist",
      item: `${siteUrl}/resources/templates/fda-qmsr-labeling-checklist`,
    },
  ],
};

export default function FdaQmsrLabelingChecklistPage() {
  return (
    <TileGrid>
      <JsonLd data={checklistSchema} />
      <JsonLd data={breadcrumbSchema} />
      <div className="contents print:hidden">
        <MarketingHeader inTileGrid />
        <TileSpacerRow />
      </div>
      <main id="main-content" className="contents">
        <QmsrChecklistPage />
        <div className="contents print:hidden">
          <CTASection
            title="Track every QMSR check"
            mutedTitle="in one controlled record."
            description="Keep product data, UDI, storage conditions, label revisions, and formal sign-offs linked so audits take minutes instead of weeks."
            primaryCta={{
              label: "Book a demo",
              href: "/contact?topic=demo",
              dataAttr: "qmsr-checklist-cta-book-demo",
            }}
            secondaryCta={{
              label: "Explore the platform",
              href: "/platform/overview",
              dataAttr: "qmsr-checklist-cta-platform",
            }}
          />
        </div>
      </main>
      <div className="contents print:hidden">
        <FooterSection inTileGrid />
      </div>
    </TileGrid>
  );
}
