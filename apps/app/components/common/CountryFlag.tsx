"use client";

import { useEffect, useState } from "react";
import { GlobalIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";

import { COUNTRIES } from "@/data/countries";
import { cn } from "@uprevit/ui/lib/utils";

type CountryFlagProps = {
  country?: string;
  className?: string;
  iconClassName?: string;
};

const COUNTRY_CODE_BY_NAME = new Map(
  COUNTRIES.map(({ name, code }) => [name.trim().toLowerCase(), code]),
);

type FlagSet = typeof import("country-flag-icons/react/3x2");

let flagSet: FlagSet | null = null;
let flagSetPromise: Promise<FlagSet> | null = null;

const loadFlagSet = () =>
  (flagSetPromise ??= import("country-flag-icons/react/3x2")
    .then((flags) => (flagSet = flags))
    .catch((error: unknown) => {
      flagSetPromise = null;
      throw error;
    }));

export function CountryFlag({
  country,
  className,
  iconClassName,
}: CountryFlagProps) {
  const [flags, setFlags] = useState(flagSet);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!flags) loadFlagSet().then(setFlags, () => setFailed(true));
  }, [flags]);

  const countryCode = country
    ? COUNTRY_CODE_BY_NAME.get(country.trim().toLowerCase())
    : undefined;
  const FlagComponent =
    countryCode && flags ? flags[countryCode as keyof FlagSet] : null;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-4 w-5 shrink-0 items-center justify-center overflow-hidden",
        className,
      )}
    >
      {FlagComponent ? (
        <FlagComponent className="h-full w-full" />
      ) : flags || failed ? (
        <Icon
          icon={GlobalIcon}
          size={12}
          strokeWidth={2}
          className={cn("text-muted-foreground", iconClassName)}
        />
      ) : null}
    </span>
  );
}
