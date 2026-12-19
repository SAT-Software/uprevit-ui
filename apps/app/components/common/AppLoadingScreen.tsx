"use client";

import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { cn } from "@uprevit/ui/lib/utils";

const U_PATH =
  "M17.172 40.36V69.76C17.172 72.7 17.896 74.963 19.342 76.55C20.789 78.137 22.912 78.93 25.712 78.93C28.512 78.93 30.659 78.137 32.152 76.55C33.646 74.963 34.392 72.7 34.392 69.76V40.36H46.362V69.69C46.362 74.077 45.429 77.787 43.562 80.82C41.696 83.853 39.176 86.14 36.002 87.68C32.876 89.22 29.376 89.99 25.502 89.99C21.629 89.99 18.152 89.243 15.072 87.75C12.039 86.21 9.636 83.923 7.862 80.89C6.089 77.81 5.202 74.077 5.202 69.69V40.36H17.172Z";

const R_PATH =
  "M61.25 88.5H49.75L49.75 54.839C49.75 53.612 49.825 52.382 50.067 51.18C52.486 39.179 59.936 35.93 63.75 34.5C69.836 32.218 76.75 33.667 79.75 35V48C70.858 41.331 63.943 46.918 61.816 52.104C61.316 53.325 61.25 54.653 61.25 55.973V88.5Z";

const ARROW_PATH =
  "M64.75 64.5V77C83.352 83.325 91.862 69.377 94.301 60.021C94.649 58.685 94.75 57.306 94.75 55.926V27H100.25L88.75 10.5L77.75 27H83.25V55.836C83.25 57.275 83.025 58.709 82.391 60.001C77.666 69.642 69.293 66.85 64.75 64.5Z";

type AnchorPoint = {
  x: number;
  y: number;
  tone: "neutral" | "purple";
};

const BLUEPRINT_POINTS: readonly AnchorPoint[] = [
  { x: 5.2, y: 40.36, tone: "neutral" },
  { x: 17.17, y: 40.36, tone: "neutral" },
  { x: 34.39, y: 40.36, tone: "neutral" },
  { x: 46.36, y: 40.36, tone: "neutral" },
  { x: 25.5, y: 89.99, tone: "neutral" },
  { x: 46.36, y: 69.69, tone: "neutral" },
  { x: 5.2, y: 69.69, tone: "neutral" },
  { x: 49.75, y: 88.5, tone: "neutral" },
  { x: 61.25, y: 88.5, tone: "neutral" },
  { x: 79.75, y: 35, tone: "neutral" },
  { x: 79.75, y: 48, tone: "neutral" },
  { x: 88.75, y: 10.5, tone: "purple" },
  { x: 77.75, y: 27, tone: "purple" },
  { x: 100.25, y: 27, tone: "purple" },
  { x: 83.25, y: 27, tone: "purple" },
  { x: 94.75, y: 27, tone: "purple" },
  { x: 64.75, y: 64.5, tone: "purple" },
  { x: 64.75, y: 77, tone: "purple" },
];

const CYCLE_DURATION = 2.6;
const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];
const EASE_IN_OUT: [number, number, number, number] = [0.77, 0, 0.175, 1];

export interface AppLoadingScreenProps {
  ariaLabel?: string;
  className?: string;
}

export function AppLoadingScreen({
  ariaLabel = "Loading",
  className,
}: AppLoadingScreenProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <div
        role="status"
        aria-live="polite"
        aria-label={ariaLabel}
        className={cn(
          "flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-background px-6 select-none",
          "[--bp-glyph-fill:#E9EAEF] dark:[--bp-glyph-fill:#1E2025]",
          "[--bp-glyph-stroke:#8E93A0] dark:[--bp-glyph-stroke:#525661]",
          "[--bp-arrow-fill:#E7D6FF] dark:[--bp-arrow-fill:#2B1D42]",
          "[--bp-arrow-stroke:#7F22FE] dark:[--bp-arrow-stroke:#9A5BFF]",
          "[--bp-dot-fill:#FDFDFD] dark:[--bp-dot-fill:#090909]",
          "[--bp-dot-neutral:#6D717D] dark:[--bp-dot-neutral:#727785]",
          "[--bp-dot-purple:#7F22FE] dark:[--bp-dot-purple:#B685FF]",
          className
        )}
      >
        <div className="relative aspect-[106/92] w-[138px] sm:w-[148px]">
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              initial={
                prefersReducedMotion
                  ? { opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }
                  : { opacity: 0, clipPath: "inset(100% 0% 0% 0%)" }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: [0.78, 1, 0.78] }
                  : {
                      clipPath: [
                        "inset(100% 0% 0% 0%)",
                        "inset(100% 0% 0% 0%)",
                        "inset(0% 0% 0% 0%)",
                        "inset(0% 0% 0% 0%)",
                        "inset(100% 0% 0% 0%)",
                        "inset(100% 0% 0% 0%)",
                      ],
                      opacity: [0, 0, 1, 1, 0, 0],
                    }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 2.2, repeat: Infinity, ease: EASE_IN_OUT }
                  : {
                      duration: CYCLE_DURATION,
                      repeat: Infinity,
                      times: [0, 0.36, 0.56, 0.76, 0.85, 1],
                      ease: [
                        "linear",
                        EASE_OUT,
                        "linear",
                        EASE_IN_OUT,
                        "linear",
                      ],
                    }
              }
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 4 106 92"
                className="h-full w-full overflow-visible"
              >
                <path d={U_PATH} fill="var(--bp-glyph-fill)" />
                <path d={R_PATH} fill="var(--bp-glyph-fill)" />
                <path d={ARROW_PATH} fill="var(--bp-arrow-fill)" />
              </svg>
            </motion.div>

            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 4 106 92"
              aria-hidden="true"
              className="relative h-full w-full overflow-visible"
            >
              <motion.path
                d={U_PATH}
                fill="none"
                stroke="var(--bp-glyph-stroke)"
                strokeWidth="0.95"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={
                  prefersReducedMotion
                    ? { pathLength: 1, pathOffset: 0, pathSpacing: 1, opacity: 1 }
                    : { pathLength: 0, pathOffset: 0, pathSpacing: 1, opacity: 0 }
                }
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        pathLength: [0, 0, 1, 1, 0, 0],
                        pathOffset: [0, 0, 0, 0, 1, 1],
                        opacity: [0, 1, 1, 1, 0, 0],
                      }
                }
                transition={{
                  duration: CYCLE_DURATION,
                  repeat: Infinity,
                  times: [0, 0.08, 0.31, 0.78, 0.9, 1],
                  ease: ["linear", EASE_OUT, "linear", EASE_IN_OUT, "linear"],
                }}
              />

              <motion.path
                d={R_PATH}
                fill="none"
                stroke="var(--bp-glyph-stroke)"
                strokeWidth="0.95"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={
                  prefersReducedMotion
                    ? { pathLength: 1, pathOffset: 0, pathSpacing: 1, opacity: 1 }
                    : { pathLength: 0, pathOffset: 0, pathSpacing: 1, opacity: 0 }
                }
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        pathLength: [0, 0, 1, 1, 0, 0],
                        pathOffset: [0, 0, 0, 0, 1, 1],
                        opacity: [0, 1, 1, 1, 0, 0],
                      }
                }
                transition={{
                  duration: CYCLE_DURATION,
                  repeat: Infinity,
                  times: [0, 0.14, 0.37, 0.8, 0.91, 1],
                  ease: ["linear", EASE_OUT, "linear", EASE_IN_OUT, "linear"],
                }}
              />

              <motion.path
                d={ARROW_PATH}
                fill="none"
                stroke="var(--bp-arrow-stroke)"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={
                  prefersReducedMotion
                    ? { pathLength: 1, pathOffset: 0, pathSpacing: 1, opacity: 1 }
                    : { pathLength: 0, pathOffset: 0, pathSpacing: 1, opacity: 0 }
                }
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        pathLength: [0, 0, 1, 1, 0, 0],
                        pathOffset: [0, 0, 0, 0, 1, 1],
                        opacity: [0, 1, 1, 1, 0, 0],
                      }
                }
                transition={{
                  duration: CYCLE_DURATION,
                  repeat: Infinity,
                  times: [0, 0.2, 0.44, 0.82, 0.93, 1],
                  ease: ["linear", EASE_OUT, "linear", EASE_IN_OUT, "linear"],
                }}
              />

              {BLUEPRINT_POINTS.map((pt, idx) => (
                <g key={idx} transform={`translate(${pt.x} ${pt.y})`}>
                  <motion.circle
                    cx={0}
                    cy={0}
                    r={1.15}
                    fill="var(--bp-dot-fill)"
                    stroke={
                      pt.tone === "purple"
                        ? "var(--bp-dot-purple)"
                        : "var(--bp-dot-neutral)"
                    }
                    strokeWidth="0.95"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1, scale: 1 }
                        : { opacity: 0, scale: 0.8 }
                    }
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : {
                            opacity: [0, 1, 1, 0, 0],
                            scale: [0.8, 1, 1, 0.8, 0.8],
                          }
                    }
                    transition={{
                      duration: CYCLE_DURATION,
                      repeat: Infinity,
                      times: [0, 0.08, 0.84, 0.93, 1],
                      ease: [EASE_OUT, "linear", EASE_OUT, "linear"],
                    }}
                  />
                </g>
              ))}
            </svg>
        </div>
      </div>
    </MotionConfig>
  );
}
