import { BrandLogo } from "@uprevit/ui/components/common/BrandLogo";

export function docsNavTitle() {
  return (
    <>
      <BrandLogo size="xs" />
      <span className="-ms-1 mt-0.5 text-body-l leading-5 font-medium text-muted-foreground">
        Docs
      </span>
      <span className="sr-only">(back to app)</span>
    </>
  );
}
