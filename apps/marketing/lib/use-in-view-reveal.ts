"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useInView, type Transition } from "motion/react";

export function useInViewReveal<T extends Element>(y: number, transition: Transition) {
  const ref = useRef<T>(null);
  const [belowFold, setBelowFold] = useState(false);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  useLayoutEffect(() => {
    const top = ref.current?.getBoundingClientRect().top ?? 0;
    if (top > window.innerHeight) setBelowFold(true);
  }, []);

  const hidden = belowFold && !inView;

  return {
    ref,
    initial: false as const,
    animate: hidden ? { opacity: 0, y } : { opacity: 1, y: 0 },
    transition: hidden ? { duration: 0 } : transition,
  };
}
