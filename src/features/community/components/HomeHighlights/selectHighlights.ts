import type { DirectoryEvent, Place } from "@/features/directory/types";
import { getNextOccurrence } from "./nextOccurrence";
import { DAY_IN_MS } from "./relativeDay";

const WINDOW_IN_DAYS = 30;
const MAX_EVENTS = 2;

/**
 * Only what is near or new earns a slot: up to two events in the next 30 days,
 * or one event and a place added in the last 30 days.
 */
export function selectHighlights(
  events: DirectoryEvent[],
  places: Place[],
  today: Date,
) {
  // The API also returns the viewer's own pending and rejected submissions.
  const upcoming = events
    .filter((event) => event.status === "active")
    .map((event) => ({ event, date: getNextOccurrence(event, today) }))
    .filter(({ date }) => date >= today)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const windowEnd = today.getTime() + WINDOW_IN_DAYS * DAY_IN_MS;
  const nearest = upcoming
    .filter(({ date }) => date.getTime() <= windowEnd)
    .slice(0, MAX_EVENTS);

  if (nearest.length === MAX_EVENTS) {
    // Counts every upcoming event, so the number matches what the agenda lists.
    return { events: nearest, moreEvents: upcoming.length - MAX_EVENTS };
  }

  const newPlacesStart = today.getTime() - WINDOW_IN_DAYS * DAY_IN_MS;
  const [place] = places
    .filter(
      ({ status, createdAt }) =>
        status === "active" && createdAt >= newPlacesStart,
    )
    .sort((a, b) => b.createdAt - a.createdAt);

  return { events: nearest, moreEvents: 0, place };
}
