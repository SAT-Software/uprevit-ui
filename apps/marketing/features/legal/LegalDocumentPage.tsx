import Link from "next/link";
import { TileRow } from "@uprevit/ui/components/common/TileGrid";
import { cn } from "@uprevit/ui/lib/utils";
import {
  BlogArticleMobileToc,
  BlogArticleSidebar,
  CopyArticleLinkButton,
} from "@/features/resources/blogs/BlogArticleSidebar";
import {
  formatLegalDate,
  getLegalToc,
  legalDocs,
  type LegalDoc,
} from "@/lib/legal";
import { legalMdxComponents } from "./LegalMdxComponents";

export function LegalDocumentPage({ doc }: { doc: LegalDoc }) {
  const Body = doc.body;
  const toc = getLegalToc(doc);
  const formattedDate = formatLegalDate(doc.lastUpdated);

  return (
    <article className="contents">
      <TileRow
        as="section"
        aria-labelledby="legal-title"
        centerClassName="relative overflow-hidden px-5 py-7 sm:px-8 sm:py-12 lg:px-10 lg:pt-[52px] lg:pb-[52px]"
      >
        <div
          aria-hidden="true"
          className="tile-dots pointer-events-none absolute bottom-0 right-0 h-[240px] w-full overflow-hidden sm:h-[300px]"
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 90% 85% at 100% 100%, transparent 0%, color-mix(in srgb, var(--tile-surface-solid) 70%, transparent) 55%, var(--tile-surface-solid) 100%)",
            }}
          />
        </div>

        <div className="relative flex flex-col gap-6 lg:gap-8">
          <nav
            aria-label="Legal documents"
            className="inline-flex w-fit flex-wrap items-center gap-1 rounded-lg border border-border bg-muted/60 p-1 dark:border-edge-2 dark:bg-surface-2"
          >
            {legalDocs.map((item) => {
              const active = item.slug === doc.slug;
              return (
                <Link
                  key={item.slug}
                  href={`/legal/${item.slug}`}
                  aria-current={active ? "page" : undefined}
                  data-attr={`legal-tab-${item.slug}`}
                  className={cn(
                    "inline-flex h-8 items-center rounded-md px-3 font-ui text-[13px] font-medium leading-4 outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-surface-4"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.shortTitle}
                </Link>
              );
            })}
          </nav>

          <div className="flex max-w-[780px] flex-col gap-3.5 lg:gap-4">
            <div className="flex flex-wrap items-center gap-3 font-ui text-body-m leading-5 text-muted-foreground">
              <span className="inline-flex h-6 items-center rounded-sm bg-muted px-2 font-ui text-body-s font-medium leading-4 text-foreground dark:bg-surface-4">
                Legal
              </span>
              <span
                aria-hidden="true"
                className="h-3.5 w-px shrink-0 bg-border dark:bg-edge-3"
              />
              <span>
                Last updated{" "}
                <time dateTime={doc.lastUpdated}>{formattedDate}</time>
              </span>
            </div>

            <h1
              id="legal-title"
              className="text-balance font-sans text-[30px] font-medium leading-[1.13] tracking-[-0.04em] text-foreground sm:text-[40px] lg:text-[48px] lg:leading-[1.12]"
            >
              {doc.title}
            </h1>

            <p className="max-w-[660px] text-pretty font-ui text-[15px] leading-[23px] text-muted-foreground sm:text-lead sm:leading-[28px]">
              {doc.description}
            </p>
          </div>
        </div>
      </TileRow>

      <BlogArticleMobileToc items={toc} />

      <TileRow
        as="section"
        aria-label={`${doc.title} content`}
        splitCenter
        centerClassName="grid grid-cols-1 gap-px lg:grid-cols-[300px_minmax(0,1fr)]"
      >
        <div className="hidden rounded-tile bg-tile py-12 pl-9 pr-7 lg:block">
          <BlogArticleSidebar items={toc} />
        </div>

        <div className="rounded-tile bg-tile px-5 pt-7 pb-9 sm:px-8 sm:py-10 lg:py-12 lg:pb-16 lg:pl-[72px] lg:pr-16">
          <div className="max-w-[720px]">
            <div className="[&>*:first-child]:mt-0">
              <Body components={legalMdxComponents} />
            </div>

            <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-separator pt-7">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-ui text-body-s text-muted-foreground">
                {legalDocs
                  .filter((item) => item.slug !== doc.slug)
                  .map((item) => (
                    <Link
                      key={item.slug}
                      href={`/legal/${item.slug}`}
                      data-attr={`legal-footer-switch-${item.slug}`}
                      className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
                    >
                      {item.title}
                    </Link>
                  ))}
              </div>

              <CopyArticleLinkButton />
            </footer>
          </div>
        </div>
      </TileRow>
    </article>
  );
}
