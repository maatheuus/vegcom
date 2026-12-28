import type { SiteEvent } from "@/features/chat/api/types";

// The day is stored at midnight UTC: local time would show the day before.
const FULL_DATE = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

const SHORT_MONTH = new Intl.DateTimeFormat("pt-BR", {
  month: "short",
  timeZone: "UTC",
});

/** "Sábado, 10 de janeiro", or "Todo dia 10 de cada mês". */
export function formatSiteEventDate({ date, monthly }: SiteEvent) {
  const day = new Date(date);
  if (monthly) return `Todo dia ${day.getUTCDate()} de cada mês`;

  const label = FULL_DATE.format(day);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** Day and short month of the next occurrence: 10 and "jan". */
export function getSiteEventDayAndMonth({ date }: SiteEvent) {
  const day = new Date(date);
  return {
    day: day.getUTCDate(),
    month: SHORT_MONTH.format(day).replace(".", ""),
  };
}
