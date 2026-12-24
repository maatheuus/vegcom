import { NEARBY_EVENTS_RADIUS_KM } from "../../constants";
import { haversineDistance } from "../../hooks/haversineDistance";
import { eventMatchesQuery } from "../../hooks/useMapContentFilters";
import type { DirectoryEvent } from "../../types";

/** "all", "monthly", "near" or a month as "YYYY-MM". */
export type AgendaWhen = string;

const MONTH_KEY = /^\d{4}-\d{2}$/;

// Event dates are UTC midnight, so months are read in UTC.
const MONTH_LABEL = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const isMonthKey = (value: string) => MONTH_KEY.test(value);

export const readWhen = (value: string | null): AgendaWhen =>
  value === "monthly" || value === "near" || (value && isMonthKey(value))
    ? value
    : "all";

export function currentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

export const formatMonthKey = (key: string) =>
  capitalize(MONTH_LABEL.format(new Date(`${key}-15T00:00:00Z`)));

export function getMonthKeys(events: DirectoryEvent[]) {
  return [
    ...new Set(
      events
        .filter((event) => !event.monthly)
        .map((event) => event.date.slice(0, 7)),
    ),
  ].sort();
}

export function distanceTo(
  event: DirectoryEvent,
  position: [number, number] | null,
) {
  if (!position || event.lat === undefined || event.lng === undefined) {
    return null;
  }
  return haversineDistance(position[0], position[1], event.lat, event.lng);
}

export function matchesAgenda(
  event: DirectoryEvent,
  query: string,
  when: AgendaWhen,
  position: [number, number] | null,
) {
  if (!eventMatchesQuery(event, query)) return false;
  if (when === "monthly") return Boolean(event.monthly);
  if (when === "near") {
    const distance = distanceTo(event, position);
    return distance !== null && distance <= NEARBY_EVENTS_RADIUS_KM;
  }
  // A monthly event happens in every month.
  if (isMonthKey(when)) return event.monthly || event.date.startsWith(when);
  return true;
}

/** Monthly events first, then one group per month, in the list's order. */
export function groupByMonth(events: DirectoryEvent[]) {
  const groups = new Map<string, DirectoryEvent[]>();
  const monthly = events.filter((event) => event.monthly);
  if (monthly.length > 0) groups.set("Todo mês", monthly);

  for (const event of events) {
    if (event.monthly) continue;
    const label = formatMonthKey(event.date.slice(0, 7));
    groups.set(label, [...(groups.get(label) ?? []), event]);
  }

  return [...groups].map(([label, items]) => ({ label, events: items }));
}
