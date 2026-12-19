export function usesMacKeys() {
  if (typeof navigator === "undefined") return false;
  const platform =
    (navigator as Navigator & { userAgentData?: { platform: string } })
      .userAgentData?.platform ?? navigator.platform;
  return (
    !/win|linux|cros/i.test(platform) || /android/i.test(navigator.userAgent)
  );
}
