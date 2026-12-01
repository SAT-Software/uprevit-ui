"use client";

import dynamic from "next/dynamic";
import { TileRow, TileSpacerRow } from "@uprevit/ui/components/common/TileGrid";

function WorkbenchSkeleton() {
  return (
    <>
      <TileRow centerClassName="px-5 py-6 sm:px-8 lg:px-10">
        <div className="h-4 w-36 rounded-xs bg-muted" />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div className="h-8 w-40 rounded-sm bg-muted" />
          <div className="h-7 w-72 rounded-sm bg-success-soft/70" />
        </div>
      </TileRow>

      <TileRow
        splitCenter
        centerClassName="grid grid-cols-1 gap-px lg:grid-cols-[minmax(0,1fr)_52px_minmax(0,1fr)]"
      >
        <div className="rounded-tile bg-tile p-4">
          <div className="h-[76px] rounded-md border border-dashed border-border bg-subtle/60" />
        </div>
        <div className="rounded-tile bg-tile p-2" />
        <div className="rounded-tile bg-tile p-4">
          <div className="h-[76px] rounded-md border border-dashed border-border bg-subtle/60" />
        </div>
      </TileRow>

      <TileRow
        splitCenter
        centerClassName="grid grid-cols-1 gap-px lg:min-h-[640px] lg:grid-cols-[minmax(0,1fr)_366px]"
      >
        <div className="min-h-[540px] rounded-tile bg-tile" />
        <div className="min-h-[540px] rounded-tile bg-tile" />
      </TileRow>

      <TileSpacerRow />
    </>
  );
}

const LabelDiffWorkbench = dynamic(() => import("./LabelDiffWorkbench"), {
  ssr: false,
  loading: () => <WorkbenchSkeleton />,
});

export default function LabelDiffPage() {
  return (
    <div className="ph-no-capture flex flex-col gap-px">
      <LabelDiffWorkbench />
    </div>
  );
}
