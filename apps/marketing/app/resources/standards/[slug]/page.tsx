import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { TileGrid, TileSpacerRow } from "@/components/TileGrid";
import CTASection from "@/features/marketing/landing-page/CTASection";
import FooterSection from "@/features/marketing/landing-page/FooterSection";
import MarketingHeader from "@/features/marketing/marketing-header";
import StandardDetailPage, {
  type StandardLinkSummary,
} from "@/features/resources/standards/StandardDetailPage";
import {
  STANDARDS_DATA,
  STANDARDS_DISCLAIMER,
  getAdjacentStandards,
  getRelatedStandards,
  getStandardBySlug,
  type StandardEntry,
} from "@/features/resources/standards/standards-data";

function toLinkSummary(item: StandardEntry): StandardLinkSummary {
  return {
    slug: item.slug,
    title: item.title,
    jurisdiction: item.jurisdiction,
    authorityShort: item.authorityShort,
  };
}
import { pageMetadata, siteUrl } from "@/lib/metadata";

type StandardPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return STANDARDS_DATA.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: StandardPageProps): Promise<Metadata> {
  const entry = getStandardBySlug((await params).slug);
  if (!entry) return {};

  const path = `/resources/standards/${entry.slug}`;
  const title =
    entry.type === "country-regulation"
      ? `${entry.jurisdiction}: ${entry.title}`
      : `${entry.title} — Medical Device Labeling Standard`;

  return pageMetadata(title, entry.summary, path, true);
}

export default async function StandardGlossaryDetailRoute({
  params,
}: StandardPageProps) {
  const entry = getStandardBySlug((await params).slug);
  if (!entry) notFound();

  const url = `${siteUrl}/resources/standards/${entry.slug}`;
  const related = getRelatedStandards(entry);
  const { previous, next } = getAdjacentStandards(entry.slug);

  return (
    <TileGrid>
      <MarketingHeader inTileGrid />
      <TileSpacerRow />
      <main id="main-content" className="contents">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": `${url}#webpage`,
            url,
            name: entry.title,
            description: entry.summary,
            inLanguage: "en-US",
            isPartOf: {
              "@type": "CollectionPage",
              "@id": `${siteUrl}/resources/standards#collection`,
              url: `${siteUrl}/resources/standards`,
              name: "Medical Device Labeling Standards Glossary",
            },
            publisher: { "@id": `${siteUrl}/#organization` },
            breadcrumb: {
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Standards glossary",
                  item: `${siteUrl}/resources/standards`,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: entry.title,
                  item: url,
                },
              ],
            },
          }}
        />
        <StandardDetailPage
          entry={entry}
          related={related.map(toLinkSummary)}
          previous={previous ? toLinkSummary(previous) : null}
          next={next ? toLinkSummary(next) : null}
          disclaimer={STANDARDS_DISCLAIMER}
        />
        <CTASection
          title="Keep every market label"
          mutedTitle="audit-ready in one place."
          description="Bring one product. We'll map your labeling requirements, run a redline review, and export the release package live on the call."
          primaryCta={{
            label: "Book a demo",
            href: "/contact?topic=demo",
            dataAttr: "standard-detail-cta-book-demo",
          }}
          secondaryCta={{
            label: "Explore the platform",
            href: "/platform/overview",
            dataAttr: "standard-detail-cta-platform",
          }}
        />
      </main>
      <FooterSection inTileGrid />
    </TileGrid>
  );
}
