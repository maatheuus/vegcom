import { ApiError, serverFetch } from "@/shared/api/axios/serverFetch";
import { cache } from "react";
import type { DirectoryEvent, DirectoryEventsPage, Place } from "../../types";

const MAX_EVENTS_PER_PAGE = 50;

async function fetchById<T>(resource: "places" | "events", id: string) {
  if (!/^\d+$/.test(id)) return null;

  try {
    return await serverFetch<T>(`/directory/${resource}/${id}`, {
      skipRedirectOn401: true,
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** `cache`: generateMetadata and the page share one request. */
export const getPlaceById = cache((id: string) =>
  fetchById<Place>("places", id),
);

export const getEventById = cache((id: string) =>
  fetchById<DirectoryEvent>("events", id),
);

export const getPlaces = () =>
  serverFetch<Place[]>("/directory/places", { skipRedirectOn401: true });

export async function getUpcomingEvents() {
  const events: DirectoryEvent[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const response = await serverFetch<DirectoryEventsPage>(
      `/directory/events?period=upcoming&page=${page}&limit=${MAX_EVENTS_PER_PAGE}`,
      { skipRedirectOn401: true },
    );

    events.push(...response.data);
    totalPages = response.pagination.totalPages;
    page += 1;
  } while (page <= totalPages);

  return events;
}
