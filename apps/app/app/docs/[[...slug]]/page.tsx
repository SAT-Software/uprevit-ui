import { source } from "@/lib/source";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  PageBreadcrumb,
} from "fumadocs-ui/layouts/docs/page";
import { notFound } from "next/navigation";
import { getMDXComponents } from "@/components/mdx";
import type { Metadata } from "next";
import { createRelativeLink } from "fumadocs-ui/mdx";
import { DocsChangelogPage } from "@/components/docs/DocsChangelogReleases";

export default async function Page(props: PageProps<"/docs/[[...slug]]">) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;
  const Container = page.url === "/docs/changelog" ? DocsChangelogPage : DocsPage;

  return (
    <Container
      className="mx-0 w-full max-w-none"
      tableOfContent={{
        style: "clerk",
      }}
      breadcrumb={{ enabled: false }}
      toc={page.data.toc}
      full={page.data.full}
    >
      <header className="relative -mx-4 -mt-6 mb-4 flex flex-col gap-1.5 overflow-hidden border-b border-separator px-4 pt-8 pb-6 md:-mx-6 md:-mt-8 md:px-6 xl:-mx-8 xl:-mt-14 xl:px-8 xl:pt-12">
        <div
          aria-hidden
          className="tile-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
        />
        <PageBreadcrumb
          includeSeparator
          className="relative mb-1 text-xs leading-4 font-medium text-muted-foreground [&_*]:font-medium [&_*]:text-muted-foreground"
        />
        <DocsTitle className="relative font-sans text-[32px] leading-9.5 font-medium tracking-[-0.03em] text-foreground">
          {page.data.title}
        </DocsTitle>
        <DocsDescription className="relative mb-0 max-w-prose text-[15px] leading-5.5 text-muted-foreground">
          {page.data.description}
        </DocsDescription>
      </header>
      <DocsBody className="max-w-none">
        <MDX
          components={getMDXComponents({
            a: createRelativeLink(source, page),
          })}
        />
      </DocsBody>
    </Container>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(
  props: PageProps<"/docs/[[...slug]]">,
): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
