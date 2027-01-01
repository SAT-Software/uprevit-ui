"use client";

import { useId } from "react";

function ReviewClipboard({ metal, back = false }: { metal: string; back?: boolean }) {
  return (
    <g transform={back ? "translate(224 134) rotate(-11)" : "translate(285 162)"}>
      <rect width="116" height="148" rx="16" className="fill-file-frame stroke-edge-3 dark:fill-surface-4" />
      <rect x="8" y="8" width="100" height="132" rx="9" className="fill-file-sheet stroke-edge-2" />
      <rect x="21" y="39" width="44" height="6" rx="3" opacity=".35" />
      {[44, 37, 43, 30].map((width, i) => (
        <g key={i} transform={`translate(21 ${53 + i * 20})`}>
          <rect width="13" height="13" rx="3" className={back ? "fill-warning/30" : "fill-none stroke-icon"} />
          {!back && i < 3 && <path d="M3 6l3 4L14-1" fill="none" stroke="currentColor" strokeWidth="2" />}
          <rect x="18" y="5" width={width} height="4" rx="2" opacity=".14" />
        </g>
      ))}
      <g transform="translate(26 -14)">
        <path
          d="M8 17H15C20 17 21 14.5 21 11.5A11 10.5 0 0 1 43 11.5C43 14.5 44 17 49 17H56A6 6 0 0 1 62 23V27A6 6 0 0 1 56 33H8A6 6 0 0 1 2 27V23A6 6 0 0 1 8 17ZM32 6.5A4 4 0 1 0 32 14.5A4 4 0 1 0 32 6.5Z"
          fill={metal}
          fillRule="evenodd"
          stroke="var(--icon)"
        />
        <path d="M9 19H55M5 29H59" stroke="var(--edge-4)" />
        <circle cx="9" cy="24" r="2" opacity=".5" />
        <circle cx="55" cy="24" r="2" opacity=".5" />
        <rect x="24" y="22" width="16" height="3.5" rx="2" className={back ? "fill-warning" : "fill-icon"} />
      </g>
    </g>
  );
}

function LabelReviewScreen() {
  return (
    <g transform="translate(495 122)">
      <rect width="306" height="172" rx="8" fill="var(--background)" />
      <g transform="translate(10 11)">
        <circle r="3" className="fill-primary-text" />
        <path d="M9 0H42M252 0H265" stroke="var(--icon)" strokeWidth="4" />
        <rect x="272" y="-4" width="17" height="8" rx="3" className="fill-primary-text" />
        <rect x="110" y="-7" width="66" height="14" rx="4" className="fill-file-frame stroke-edge-3" />
        <path d="M117 0h6M129 0h6M132-3v6M142-4v8M149-3h5v6h-5zM158-3h5v6h-5z" fill="none" stroke="var(--fg-secondary)" />
      </g>
      <path d="M0 23H306M153 23V172" stroke="var(--edge-4)" />
      {[false, true].map((revised) => (
        <g key={String(revised)} transform={`translate(${revised ? 165 : 12} 36)`}>
          <rect width="129" height="123" rx="4" className="fill-card stroke-edge-4 dark:fill-surface-3" />
          <g opacity=".55">
            <rect x="10" y="11" width="66" height="7" rx="2" />
            <rect x="97" y="10" width="22" height="20" rx="2" />
            <path d="M12 26H55M12 103H49M12 111H40" stroke="currentColor" strokeWidth="3" />
          </g>
          <path d="M11 40H118M11 92H118" stroke="var(--edge-4)" />
          <path d="M12 52H40M12 66H34M12 80H47M66 52H96M66 80H108" stroke="var(--icon)" strokeWidth="4" />
          <g className={revised ? "text-diff-added" : "text-diff-removed"}>
            <rect x="59" y="59" width="60" height="14" rx="3" fill="currentColor" fillOpacity=".15" stroke="currentColor" />
            <rect x="65" y="64" width={revised ? 27 : 41} height="4" rx="1" fill="currentColor" />
          </g>
          <path d="M68 100v13m4-13v13m3-13v13m6-13v13m5-13v13m3-13v13m4-13v13m6-13v13m3-13v13m5-13v13m7-13v13m3-13v13" stroke="currentColor" strokeWidth="2" opacity=".65" />
        </g>
      ))}
    </g>
  );
}

export function LabelComparisonCover() {
  const metal = useId();

  return (
    <div
      role="img"
      aria-label="Manual review uses paper checklists. Automatic review compares two label versions and highlights a changed field in red on the left and blue on the right."
      className="flex size-full items-center justify-center"
    >
      <div className="relative w-full max-w-170 font-ui text-xs font-medium">
        <svg viewBox="180 80 680 276" fill="currentColor" strokeLinecap="round" strokeLinejoin="round" className="w-full text-foreground">
          <defs>
            <linearGradient id={metal} x2="0" y2="1">
              <stop stopColor="var(--file-sheet)" />
              <stop offset=".45" stopColor="var(--faint-foreground)" />
              <stop offset=".55" stopColor="var(--file-frame)" />
              <stop offset="1" stopColor="var(--surface-4)" />
            </linearGradient>
          </defs>
          <g className="drop-shadow-sm">
            <ReviewClipboard metal={`url(#${metal})`} back />
            <ReviewClipboard metal={`url(#${metal})`} />
          </g>
          <path d="M412 228H476" stroke="var(--icon)" strokeDasharray="2 3" />
          <circle cx="412" cy="228" r="2" fill="var(--icon)" />
          <circle cx="476" cy="228" r="2" fill="var(--icon)" />
          <g className="drop-shadow-sm">
            <rect x="488" y="115" width="320" height="190" rx="14" className="fill-file-frame stroke-edge-4 dark:fill-surface-4" />
            <LabelReviewScreen />
            <path d="M472 300H824Q824 310 814 310H482Q472 310 472 300Z" className="fill-file-frame stroke-edge-4 dark:fill-surface-4" />
            <rect x="616" y="300" width="64" height="4" rx="2" fill="var(--edge-3)" />
          </g>
        </svg>
        <span className="absolute top-5/6 left-24/100 -translate-1/2 rounded-lg border border-edge-3 bg-muted px-2 py-1 whitespace-nowrap shadow-sm dark:bg-foreground dark:text-background">
          Manual review
        </span>
        <span className="absolute top-5/6 left-69/100 -translate-1/2 rounded-lg bg-primary-600 px-2 py-1 whitespace-nowrap text-primary-foreground shadow-sm">
          Automatic review
        </span>
      </div>
    </div>
  );
}
