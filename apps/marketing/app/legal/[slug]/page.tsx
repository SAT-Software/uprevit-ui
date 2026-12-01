import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { TileGrid, TileSpacerRow } from "@uprevit/ui/components/common/TileGrid";
import FooterSection from "@/features/marketing/landing-page/FooterSection";
import MarketingHeader from "@/features/marketing/marketing-header";
import { LegalDocumentPage } from "@/features/legal/LegalDocumentPage";
import { getLegalDoc, legalDocs } from "@/lib/legal";
import { pageMetadata, siteUrl } from "@/lib/metadata";

type LegalPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return legalDocs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: LegalPageProps): Promise<Metadata> {
  const doc = getLegalDoc((await params).slug);
  if (!doc) return {};

  return pageMetadata(
    doc.title,
    doc.description,
    `/legal/${doc.slug}`,
  );
}

export default async function LegalPage({ params }: LegalPageProps) {
  const doc = getLegalDoc((await params).slug);
  if (!doc) notFound();

  const url = `${siteUrl}/legal/${doc.slug}`;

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
            name: doc.title,
            description: doc.description,
            dateModified: doc.lastUpdated,
            publisher: { "@id": `${siteUrl}/#organization` },
          }}
        />
        <LegalDocumentPage doc={doc} />
      </main>
      <TileSpacerRow />
      <FooterSection inTileGrid />
    </TileGrid>
  );
}
