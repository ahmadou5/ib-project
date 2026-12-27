const shortDateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const monthDayFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const dateTimeFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});

export function formatShortDate(iso: string): string {
  return shortDateFmt.format(new Date(iso));
}

export function formatMonthDay(iso: string): string {
  return monthDayFmt.format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return dateTimeFmt.format(new Date(iso));
}

/**
 * SSR-safe expiry badge: during prerender/hydration (nowMs === null) renders
 * a deterministic date string; after client mount renders relative days left.
 */
export function getExpiryBadge(
  iso: string,
  nowMs: number | null
): { label: string; urgent: boolean } {
  if (nowMs === null) {
    return { label: `Until ${formatMonthDay(iso)}`, urgent: false };
  }
  const days = Math.ceil(
    (new Date(iso).getTime() - nowMs) / (1000 * 60 * 60 * 24)
  );
  if (days <= 1) return { label: "Expires soon", urgent: true };
  if (days <= 5) return { label: `${days}d left`, urgent: true };
  return { label: `${days}d left`, urgent: false };
}

