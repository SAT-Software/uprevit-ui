import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { blogMdxComponents } from "@/features/resources/blogs/BlogMdxComponents";

export const legalMdxComponents: MDXComponents = {
  ...blogMdxComponents,
  a: ({ href = "", ...props }) => {
    const className =
      "font-medium text-foreground underline decoration-primary-300 underline-offset-4 transition-colors hover:decoration-primary dark:decoration-primary-text/50 dark:hover:decoration-primary-text";
    if (href.startsWith("mailto:") || href.startsWith("http")) {
      return (
        <a
          href={href}
          data-attr="legal-inline-link"
          className={className}
          {...props}
        />
      );
    }
    return (
      <Link
        href={href}
        data-attr="legal-inline-link"
        className={className}
        {...props}
      />
    );
  },
  table: (props) => (
    <div className="my-6 overflow-x-auto rounded-lg border border-separator dark:border-edge-2">
      <table
        className="w-full border-collapse text-left font-ui text-[14px] leading-[22px] text-fg-secondary"
        {...props}
      />
    </div>
  ),
  thead: (props) => (
    <thead
      className="border-b border-separator bg-muted/50 text-foreground dark:border-edge-2 dark:bg-surface-2"
      {...props}
    />
  ),
  tbody: (props) => (
    <tbody className="divide-y divide-separator dark:divide-edge-1" {...props} />
  ),
  tr: (props) => <tr {...props} />,
  th: (props) => (
    <th
      className="px-4 py-3 font-medium text-foreground align-top"
      {...props}
    />
  ),
  td: (props) => <td className="px-4 py-3 align-top" {...props} />,
};
