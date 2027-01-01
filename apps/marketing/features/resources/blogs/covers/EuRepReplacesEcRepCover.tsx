"use client";

import { useId } from "react";

const STICKER =
  "M525 154H884Q906 154 906 176V301Q906 315 891 330L834 382Q825 390 807 390H525Q503 390 503 368V176Q503 154 525 154Z";

export function EuRepReplacesEcRepCover() {
  const id = useId();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 960 540"
      className="size-full overflow-visible text-foreground [--curl:#a6c4ff] [--shade:#0002] dark:[--back:#426ea5] dark:[--curl:#29497b] dark:[--ridge:#80b7fa] dark:[--shade:#0009]"
      style={{ background: "radial-gradient(ellipse at 70% 50%, var(--info-soft), transparent 65%)" }}
      fontFamily="system-ui, sans-serif"
      fontWeight="730"
      fontSize="76"
      letterSpacing="-3"
      textAnchor="middle"
      fill="currentColor"
    >
      <defs>
        <linearGradient id={`${id}-stock`} x2="0" y2="1">
          <stop stopColor="var(--file-frame)" />
          <stop offset=".4" stopColor="var(--file-sheet)" />
          <stop offset="1" stopColor="var(--file-frame)" />
        </linearGradient>
        <linearGradient id={`${id}-face`} x2=".8" y2="1">
          <stop stopColor="var(--file-sheet)" />
          <stop offset=".8" stopColor="var(--info-soft)" />
          <stop offset="1" stopColor="var(--curl)" />
        </linearGradient>
        <linearGradient id={`${id}-fold`} x1="1" y1="1" x2=".4" y2=".4">
          <stop stopColor="var(--info)" />
          <stop offset=".44" stopColor="var(--curl)" />
          <stop offset=".67" stopColor="var(--ridge, var(--file-sheet))" />
          <stop offset="1" stopColor="var(--back, var(--info-soft))" />
        </linearGradient>
        <pattern id={`${id}-holes`} width="40" height="32" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="16" r="6" fill="var(--background)" stroke="var(--edge-2)" strokeWidth="2" />
        </pattern>
      </defs>
      <g transform="rotate(-9 480 270)">
        <g style={{ filter: "drop-shadow(0 10px 15px var(--shade))" }}>
          <rect
            x="-720" y="128" width="2400" height="284"
            fill={`url(#${id}-stock)`} stroke="var(--edge-2)" strokeWidth="2"
          />
          <path d="M-720 165H1680M-720 375H1680" stroke="currentColor" opacity=".18" strokeWidth="2" strokeDasharray="6 6" />
          <rect x="-720" y="128" width="2400" height="32" fill={`url(#${id}-holes)`} />
          <rect x="-720" y="384" width="2400" height="32" fill={`url(#${id}-holes)`} transform="translate(0 -4)" />
        </g>
        <g transform="translate(82 219) scale(.86)" opacity=".52">
          <rect width="315" height="118" rx="4" stroke="currentColor" strokeWidth="7" fill="none" />
          <text x="157" y="86">EC REP</text>
        </g>
        <path
          d="M393 270h72m-27-27 27 27-27 27"
          stroke="currentColor"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g style={{ filter: "drop-shadow(1px 3px 3px var(--shade)) drop-shadow(3px 12px 12px var(--shade))" }}>
          <path d={STICKER} fill="var(--file-sheet)" />
          <path d={STICKER} fill={`url(#${id}-face)`} stroke="var(--edge-2)" strokeWidth="1.5" />
          <g color="var(--info)" transform="translate(547 205)">
            <rect width="315" height="118" rx="4" stroke="currentColor" strokeWidth="8" fill="none" />
            <text x="157" y="86">EU REP</text>
          </g>
          <path
            d="M806 390Q827 389 825 367L823 335Q823 316 843 316L881 318Q902 319 906 299Q905 319 887 338L846 376Q831 390 806 390Z"
            fill={`url(#${id}-fold)`}
            style={{ filter: "drop-shadow(-2px -3px 4px var(--shade))" }}
          />
        </g>
      </g>
    </svg>
  );
}
