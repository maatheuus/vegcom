"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type {
  MapContentFilter,
  PlaceDistanceFilter,
} from "../components/MapFilters";
import {
  CATEGORY_LABELS,
  DIET_LABELS,
  NEARBY_PLACES_RADIUS_KM,
} from "../constants";
import type {
  DirectoryEvent,
  FilterDiet,
  Place,
  PlaceCategory,
} from "../types";
import { haversineDistance } from "./haversineDistance";

const MONTH_FORMATTER = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
});

// Case- and accent-insensitive, so "sao paulo" finds "São Paulo".
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const matchesQuery = (query: string, fields: (string | undefined)[]) =>
  query === "" ||
  fields.some((field) => field && normalize(field).includes(query));

const eventFields = (event: DirectoryEvent) => [
  event.title,
  event.location,
  event.street,
  event.city,
];

/** Same search as the map's, for events loaded elsewhere (past events). */
export const eventMatchesQuery = (event: DirectoryEvent, query: string) =>
  matchesQuery(normalize(query.trim()), eventFields(event));

// Map filters in the URL, so a search can be shared or survive a reload.
// Named apart from the agenda's own `month` and `city` params.
const URL_KEYS = {
  query: "q",
  content: "show",
  category: "category",
  diet: "diet",
  distance: "near",
  month: "event_month",
} as const;

const isKeyOf = <T extends object>(record: T, value: string | null) =>
  value !== null && Object.keys(record).includes(value);

function readUrlFilters(params: URLSearchParams) {
  const content = params.get(URL_KEYS.content);
  const category = params.get(URL_KEYS.category);
  const diet = params.get(URL_KEYS.diet);
  const month = params.get(URL_KEYS.month);

  return {
    query: params.get(URL_KEYS.query) ?? "",
    content: (content === "events" || content === "places"
      ? content
      : "all") as MapContentFilter,
    category: (isKeyOf(CATEGORY_LABELS, category) ? category : "all") as
      PlaceCategory | "all",
    diet: (isKeyOf(DIET_LABELS, diet) ? diet : "all") as FilterDiet,
    distance: (params.get(URL_KEYS.distance) === "1"
      ? "nearby"
      : "all") as PlaceDistanceFilter,
    month: month && /^\d{4}-\d{2}$/.test(month) ? month : "all",
  };
}

export function useMapContentFilters(
  places: Place[],
  events: DirectoryEvent[],
  userPosition: [number, number] | null,
  onRequestLocation: () => void,
) {
  const searchParams = useSearchParams();
  const [initial] = useState(() => readUrlFilters(searchParams));
  const [content, setContent] = useState(initial.content);
  const [eventMonth, setEventMonth] = useState(initial.month);
  const [placeCategory, setPlaceCategory] = useState(initial.category);
  const [placeDiet, setPlaceDiet] = useState(initial.diet);
  const [placeDistance, setPlaceDistance] = useState(initial.distance);
  const [query, setQuery] = useState(initial.query);
  const normalizedQuery = normalize(query.trim());

  const eventMonths = [
    ...new Set(events.map((event) => event.date.slice(0, 7))),
  ]
    .sort()
    .map((value) => ({
      value,
      label: MONTH_FORMATTER.format(new Date(`${value}-02T12:00:00`)),
    }));
  const placeCategories = [...new Set(places.map((place) => place.category))];

  const filteredEvents = useMemo(
    () =>
      events.filter(
        (event) =>
          (eventMonth === "all" ||
            event.monthly ||
            event.date.startsWith(eventMonth)) &&
          matchesQuery(normalizedQuery, eventFields(event)),
      ),
    [eventMonth, events, normalizedQuery],
  );
  const filteredPlaces = useMemo(
    () =>
      places.filter((place) => {
        const matchesCategory =
          placeCategory === "all" || place.category === placeCategory;
        const matchesDiet = placeDiet === "all" || place.diet === placeDiet;
        const matchesDistance =
          placeDistance === "all" ||
          (userPosition !== null &&
            haversineDistance(
              userPosition[0],
              userPosition[1],
              place.lat,
              place.lng,
            ) <= NEARBY_PLACES_RADIUS_KM);

        return (
          matchesCategory &&
          matchesDiet &&
          matchesDistance &&
          matchesQuery(normalizedQuery, [place.name, place.details.address])
        );
      }),
    [
      normalizedQuery,
      placeCategory,
      placeDiet,
      placeDistance,
      places,
      userPosition,
    ],
  );

  // history.replaceState, not router.replace: no server round trip on each
  // keystroke, and Next.js still keeps useSearchParams in step.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const values: Record<string, string | null> = {
      [URL_KEYS.query]: query.trim() || null,
      [URL_KEYS.content]: content === "all" ? null : content,
      [URL_KEYS.category]: placeCategory === "all" ? null : placeCategory,
      [URL_KEYS.diet]: placeDiet === "all" ? null : placeDiet,
      [URL_KEYS.distance]: placeDistance === "nearby" ? "1" : null,
      [URL_KEYS.month]: eventMonth === "all" ? null : eventMonth,
    };
    for (const [key, value] of Object.entries(values)) {
      if (value === null) params.delete(key);
      else params.set(key, value);
    }
    const search = params.toString();
    const url = `${window.location.pathname}${search ? `?${search}` : ""}`;
    if (url !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(window.history.state, "", url);
    }
  }, [content, eventMonth, placeCategory, placeDiet, placeDistance, query]);

  // Memorizados: o mapa refaz o enquadramento quando a referência de `events` muda.
  const visibleEvents = content === "places" ? [] : filteredEvents;
  const visiblePlaces = content === "events" ? [] : filteredPlaces;

  const changeContent = (nextContent: MapContentFilter) => {
    setContent(nextContent);
    if (nextContent !== "events") setEventMonth("all");
    if (nextContent !== "places") {
      setPlaceCategory("all");
      setPlaceDiet("all");
      setPlaceDistance("all");
    }
  };

  const changePlaceDistance = (nextDistance: PlaceDistanceFilter) => {
    setPlaceDistance(nextDistance);
    if (nextDistance === "nearby" && !userPosition) onRequestLocation();
  };

  const showAllEvents = () => {
    setContent("events");
    setEventMonth("all");
  };

  // Phone chips: unlike the desktop tabs, the other filters stay set, since
  // the filters sheet always shows all of them.
  const showContent = (
    nextContent: MapContentFilter,
    category: PlaceCategory | "all" = "all",
  ) => {
    setContent(nextContent);
    setPlaceCategory(category);
  };

  const clearFilters = () => {
    setEventMonth("all");
    setPlaceDiet("all");
    setPlaceDistance("all");
  };

  const activeFilterCount = [eventMonth, placeDiet, placeDistance].filter(
    (value) => value !== "all",
  ).length;

  return {
    filterProps: {
      content,
      onContentChange: changeContent,
      eventCount: filteredEvents.length,
      placeCount: filteredPlaces.length,
      months: eventMonths,
      selectedMonth: eventMonth,
      onMonthChange: setEventMonth,
      categories: placeCategories,
      selectedCategory: placeCategory,
      onCategoryChange: setPlaceCategory,
      selectedDiet: placeDiet,
      onDietChange: setPlaceDiet,
      selectedDistance: placeDistance,
      onDistanceChange: changePlaceDistance,
    },
    visibleEvents,
    visiblePlaces,
    showAllEvents,
    showContent,
    clearFilters,
    activeFilterCount,
    query,
    setQuery,
  };
}
