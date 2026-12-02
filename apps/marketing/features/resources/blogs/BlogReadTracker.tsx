"use client";

import * as React from "react";
import { track } from "@/lib/analytics";

const READ_DEPTHS = [25, 50, 75, 100];

export function BlogReadTracker({
  slug,
  category,
  children,
}: {
  slug: string;
  category: string;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const body = ref.current;
    if (!body) return;
    const properties = { slug, category };
    track("blog_post_viewed", properties);

    const reached = new Set<number>();
    const startedAt = Date.now();
    const onScroll = () => {
      const { top, height } = body.getBoundingClientRect();
      const percent = ((window.innerHeight - top) / height) * 100;
      for (const depth of READ_DEPTHS) {
        if (percent < depth || reached.has(depth)) continue;
        reached.add(depth);
        track("blog_post_read", {
          ...properties,
          depth,
          seconds: Math.round((Date.now() - startedAt) / 1000),
        });
      }
      if (reached.size === READ_DEPTHS.length) {
        window.removeEventListener("scroll", onScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [slug, category]);

  return <div ref={ref}>{children}</div>;
}
