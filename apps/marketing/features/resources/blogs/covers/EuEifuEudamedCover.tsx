export function EuEifuEudamedCover() {
  return (
    <svg
      role="img"
      aria-label="An electronic IFU linked by its URL to the matching EUDAMED device record."
      viewBox="0 0 560 320"
      className="size-full font-sans text-foreground"
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g className="fill-card stroke-border drop-shadow-md">
        <path d="M70 69h82l42 42v130q0 12-12 12H70q-12 0-12-12V81q0-12 12-12Z" />
        <path d="M152 69v30q0 12 12 12h30Z" className="fill-muted" />
        <rect x="286" y="59" width="224" height="202" rx="18" className="fill-muted" />
        <rect x="291" y="64" width="214" height="192" rx="14" />
      </g>
      <g fill="currentColor" fontWeight="600">
        <text x="78" y="134" fontSize="30">IFU</text>
        <text x="311" y="99" fontSize="17">Device record</text>
        <text x="311" y="139" fontSize="13">UDI-DI</text>
        <text x="311" y="190" fontSize="13">eIFU URL</text>
      </g>
      <path d="M79 161h93M79 178h93M79 195h65M79 225h39M313 154h127" stroke="currentColor" opacity=".18" strokeWidth="6" />
      <path d="M292 114h212" className="stroke-border" />
      <path d="M194 160C240 160 240 217 286 217" stroke="currentColor" strokeDasharray="3 5" strokeWidth="2" />
      <g className="fill-card stroke-foreground" strokeWidth="2">
        <circle cx="194" cy="160" r="4" />
        <circle cx="286" cy="217" r="4" />
      </g>
      <g className="text-emerald-700 dark:text-emerald-400">
        <rect x="309" y="200" width="177" height="34" rx="8" fill="currentColor" opacity=".1" />
        <path d="M333 213h-6a4 4 0 0 0 0 8h3m5 0h5a4 4 0 0 0 0-8h-3m-8 4h9m124 0 4 4 8-9" stroke="currentColor" strokeWidth="2" />
        <text x="354" y="222" fill="currentColor" fontSize="14" fontWeight="600">https://…</text>
      </g>
    </svg>
  );
}
