import clsx from "clsx";
import { ChevronDown, ChevronLeft, Repeat2, ZoomOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useEvents } from "../../api/queries/getDirectoryApiClient";
import { CATEGORY_SINGULAR_LABELS, DIET_LABELS } from "../../constants";
import { haversineDistance } from "../../hooks/haversineDistance";
import { eventMatchesQuery } from "../../hooks/useMapContentFilters";
import type { DirectoryEvent, Place } from "../../types";
import { FullPageLink } from "../FullPageLink";
import type { MapBounds } from "../MapContent";
import type { MapContentFilter } from "../MapFilters";
import {
  CATEGORY_ICONS,
  EventDetails,
  PlaceDetails,
} from "./MapResultsDetails";

export type SheetSnap = "peek" | "half" | "full";

// Peek shows the header only (plus the phone's home-bar area). Full stops
// below the search bar and chips.
const PEEK_HEIGHT = 58;
const FULL_TOP_GAP = 120;
export const HALF_RATIO = 0.45;
const SNAP_HEIGHTS: Record<SheetSnap, string> = {
  peek: `calc(${PEEK_HEIGHT}px + env(safe-area-inset-bottom))`,
  half: `${HALF_RATIO * 100}%`,
  full: `calc(100% - ${FULL_TOP_GAP}px)`,
};
const SNAP_ORDER: SheetSnap[] = ["peek", "half", "full"];
// A drag shorter than this is a tap.
const DRAG_THRESHOLD = 6;
// A release faster than this (px/ms) moves on to the next height in the
// direction of the gesture, wherever the sheet is let go.
const FLICK_VELOCITY = 0.4;

// Event dates come as UTC midnight ("2026-08-11T00:00:00.000Z"), so they are
// read in UTC; in Brazil's time zone they would show the day before.
const SHORT_MONTH = new Intl.DateTimeFormat("pt-BR", {
  month: "short",
  timeZone: "UTC",
});
const DISTANCE = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

export type MappedEvent = DirectoryEvent & { lat: number; lng: number };

export type SheetSelection =
  | { kind: "place"; place: Place }
  | { kind: "event"; event: DirectoryEvent; isPast: boolean };

const hasCoordinates = (event: DirectoryEvent): event is MappedEvent =>
  event.lat !== undefined && event.lng !== undefined;

const isInBounds = (bounds: MapBounds, lat: number, lng: number) =>
  lat >= bounds.south &&
  lat <= bounds.north &&
  lng >= bounds.west &&
  lng <= bounds.east;

const plural = (count: number, singular: string, pluralForm: string) =>
  `${count} ${count === 1 ? singular : pluralForm}`;

interface MapResultsSheetProps {
  snap: SheetSnap;
  onSnapChange: (snap: SheetSnap) => void;
  bounds: MapBounds | null;
  places: Place[];
  events: DirectoryEvent[];
  userPosition: [number, number] | null;
  content: MapContentFilter;
  query: string;
  selection: SheetSelection | null;
  onCloseDetail: () => void;
  onReport: (place: Place) => void;
  onPlaceSelect: (place: Place) => void;
  onEventSelect: (event: MappedEvent, isPast: boolean) => void;
  onOpenAgenda: () => void;
  /** Frames every result on the map, including those outside the view. */
  onShowAll: () => void;
}

/** Phone only: what the map shows right now, as a list the user can drag up. */
export function MapResultsSheet({
  snap,
  onSnapChange,
  bounds,
  places,
  events,
  userPosition,
  content,
  query,
  selection,
  onCloseDetail,
  onReport,
  onPlaceSelect,
  onEventSelect,
  onOpenAgenda,
  onShowAll,
}: MapResultsSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    startY: number;
    startHeight: number;
    lastY: number;
    lastTime: number;
    // Upward speed in px/ms (negative when moving down).
    velocity: number;
  } | null>(null);
  // The click that ends a drag must not also toggle the sheet.
  const didDrag = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const isFull = snap === "full";

  const [isPastOpen, setIsPastOpen] = useState(false);

  const toggle = () => onSnapChange(snap === "peek" ? "half" : "peek");

  useEffect(() => {
    if (!selection) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseDetail();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [selection, onCloseDetail]);

  const distanceTo = (lat: number, lng: number) =>
    userPosition
      ? haversineDistance(userPosition[0], userPosition[1], lat, lng)
      : null;

  const areaEvents = bounds
    ? events.filter(
        (event): event is MappedEvent =>
          hasCoordinates(event) && isInBounds(bounds, event.lat, event.lng),
      )
    : [];
  const areaPlaces = bounds
    ? places
        .filter((place) => isInBounds(bounds, place.lat, place.lng))
        .map((place) => ({
          place,
          distance: distanceTo(place.lat, place.lng),
        }))
        .sort((a, b) =>
          a.distance !== null && b.distance !== null
            ? a.distance - b.distance
            : a.place.name.localeCompare(b.place.name, "pt-BR"),
        )
    : [];

  const outsideCount =
    events.filter(hasCoordinates).length +
    places.length -
    areaEvents.length -
    areaPlaces.length;

  const summary =
    areaEvents.length + areaPlaces.length === 0
      ? "Nada nesta área"
      : [
          areaEvents.length > 0 &&
            plural(areaEvents.length, "evento", "eventos"),
          areaPlaces.length > 0 && plural(areaPlaces.length, "local", "locais"),
        ]
          .filter(Boolean)
          .join(" e ") + " nesta área";
  const title = !selection
    ? summary
    : selection.kind === "place"
      ? selection.place.name
      : selection.event.title;
  const selectionKey = !selection
    ? "list"
    : selection.kind === "place"
      ? `place-${selection.place.id}`
      : `event-${selection.event.id}`;

  const snapHeightsPx = (): Record<SheetSnap, number> => {
    const parentHeight = sheetRef.current?.parentElement?.clientHeight ?? 0;
    return {
      peek: PEEK_HEIGHT,
      half: parentHeight * HALF_RATIO,
      full: parentHeight - FULL_TOP_GAP,
    };
  };

  // During a drag the height is set on the element directly, so the list
  // does not re-render on every pointer move.
  const setHeight = (height: string) => {
    if (sheetRef.current) sheetRef.current.style.height = height;
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (!sheetRef.current) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    // At full height the list scrolls, so only the header moves the sheet.
    // Lower down, the whole sheet does, like the phone's own sheets.
    if (isFull && !headerRef.current?.contains(event.target as Node)) return;
    drag.current = {
      startY: event.clientY,
      startHeight: sheetRef.current.offsetHeight,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocity: 0,
    };
    didDrag.current = false;
  };

  // Sheet height for a pointer position, kept between peek and full.
  const heightAt = (clientY: number, startY: number, startHeight: number) => {
    const heights = snapHeightsPx();
    return Math.min(
      Math.max(startHeight + startY - clientY, heights.peek),
      heights.full,
    );
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const current = drag.current;
    if (!current) return;
    if (
      !didDrag.current &&
      Math.abs(current.startY - event.clientY) < DRAG_THRESHOLD
    ) {
      return;
    }
    if (!didDrag.current) {
      didDrag.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsDragging(true);
    }

    const elapsed = event.timeStamp - current.lastTime;
    if (elapsed > 0) {
      current.velocity = (current.lastY - event.clientY) / elapsed;
      current.lastY = event.clientY;
      current.lastTime = event.timeStamp;
    }
    setHeight(
      `${heightAt(event.clientY, current.startY, current.startHeight)}px`,
    );
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLElement>) => {
    const current = drag.current;
    drag.current = null;
    if (!current || !didDrag.current) return;
    setIsDragging(false);

    const finalHeight = heightAt(
      event.clientY,
      current.startY,
      current.startHeight,
    );
    const heights = snapHeightsPx();
    // A pause before letting go is not a flick.
    const isFlick =
      event.timeStamp - current.lastTime < 100 &&
      Math.abs(current.velocity) > FLICK_VELOCITY;

    let next = SNAP_ORDER.reduce((best, candidate) =>
      Math.abs(heights[candidate] - finalHeight) <
      Math.abs(heights[best] - finalHeight)
        ? candidate
        : best,
    );
    if (isFlick && current.velocity > 0) {
      next = SNAP_ORDER.find((c) => heights[c] > finalHeight + 1) ?? "full";
    } else if (isFlick) {
      next =
        [...SNAP_ORDER].reverse().find((c) => heights[c] < finalHeight - 1) ??
        "peek";
    }

    setHeight(SNAP_HEIGHTS[next]);
    onSnapChange(next);
  };

  const handlePointerCancel = () => {
    const wasDragging = didDrag.current;
    drag.current = null;
    if (!wasDragging) return;
    setIsDragging(false);
    setHeight(SNAP_HEIGHTS[snap]);
  };

  return (
    <section
      ref={sheetRef}
      aria-label="Resultados no mapa"
      style={{ height: SNAP_HEIGHTS[snap] }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className={clsx(
        "absolute inset-x-0 bottom-0 z-[1002] flex flex-col overflow-hidden rounded-t-[1.75rem] border border-b-0 border-green-200 bg-green-50 shadow-[0_-10px_30px_rgba(27,78,48,0.14)] md:hidden",
        isDragging
          ? "select-none"
          : "transition-[height] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
      )}
    >
      <div
        ref={headerRef}
        className="relative shrink-0 cursor-grab touch-none select-none active:cursor-grabbing"
      >
        <button
          type="button"
          aria-expanded={snap !== "peek"}
          onClick={() => {
            if (didDrag.current) {
              didDrag.current = false;
              return;
            }
            // Peek opens to half; half or full goes back down to peek.
            toggle();
          }}
          className="block w-full px-5 pt-2.5 pb-3 text-left focus-visible:outline-none"
        >
          <span
            className="mx-auto block h-1 w-10 rounded-full bg-green-200/70"
            aria-hidden
          />
          <span
            className={clsx(
              "mt-2.5 text-green-500",
              // The peek height only fits one line.
              snap === "peek" || !selection ? "block truncate" : "line-clamp-2",
              selection
                ? "font-maitree pr-32 pl-7 text-lg leading-tight font-bold"
                : "pr-28 text-sm font-bold",
            )}
          >
            {title}
          </span>
        </button>
        {selection ? (
          <>
            <button
              type="button"
              onClick={onCloseDetail}
              aria-label="Voltar à lista"
              className="absolute top-3.75 left-2 inline-flex size-10 items-center justify-center rounded-full text-green-500 transition-[background-color,scale] duration-150 hover:bg-green-100 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none active:scale-[0.96]"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <div className="absolute top-4.75 right-5">
              {selection.kind === "place" ? (
                <FullPageLink kind="places" item={selection.place} />
              ) : (
                <FullPageLink kind="events" item={selection.event} />
              )}
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={onOpenAgenda}
            className="absolute right-3 bottom-1.5 min-h-9 px-2 text-xs font-bold text-green-200 underline underline-offset-2"
          >
            Agenda completa
          </button>
        )}
      </div>

      {/* Keyed so a new item or the list opens scrolled to the top. */}
      {/* Below full height a finger on the list drags the sheet instead of
          scrolling it. Keyed so a new item or the list opens at the top. */}
      <div
        key={selectionKey}
        className={clsx(
          "hidden-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-[max(1rem,env(safe-area-inset-bottom))]",
          !isFull && "touch-none",
        )}
      >
        {selection?.kind === "place" ? (
          <PlaceDetails
            place={selection.place}
            userPosition={userPosition}
            onReport={() => onReport(selection.place)}
            onDeleted={onCloseDetail}
          />
        ) : selection?.kind === "event" ? (
          <EventDetails event={selection.event} isPast={selection.isPast} />
        ) : areaEvents.length + areaPlaces.length === 0 ? (
          <p className="px-2 pt-6 pb-4 text-center text-sm text-green-200">
            Nada aparece nesta parte do mapa.
          </p>
        ) : (
          <>
            {areaEvents.length > 0 && (
              <ResultsGroup title="Próximos eventos">
                {areaEvents.map((event) => (
                  <li key={`event-${event.id}`}>
                    <EventRow
                      event={event}
                      onSelect={() => onEventSelect(event, false)}
                    />
                  </li>
                ))}
              </ResultsGroup>
            )}
            {areaPlaces.length > 0 && (
              <ResultsGroup title="Locais">
                {areaPlaces.map(({ place, distance }) => (
                  <li key={`place-${place.id}`}>
                    <PlaceRow
                      place={place}
                      distance={distance}
                      onSelect={() => onPlaceSelect(place)}
                    />
                  </li>
                ))}
              </ResultsGroup>
            )}
          </>
        )}
        {!selection && outsideCount > 0 && (
          <button
            type="button"
            onClick={onShowAll}
            className="mx-auto mb-4 flex min-h-11 items-center justify-center gap-2 rounded-full border border-green-200 bg-white px-5 text-sm font-bold text-green-500 transition-[background-color,scale] duration-150 hover:bg-green-100 active:scale-[0.96]"
          >
            <ZoomOut className="size-4" aria-hidden />
            Ver mais {plural(outsideCount, "resultado", "resultados")}
          </button>
        )}
        {!selection && content !== "places" && (
          <div className="mb-3 border-t border-green-100 pt-2">
            <button
              type="button"
              aria-expanded={isPastOpen}
              onClick={() => setIsPastOpen((current) => !current)}
              className="flex min-h-10 w-full items-center justify-between rounded-xl px-2 text-[11px] font-bold tracking-[0.12em] text-green-200 uppercase hover:bg-green-100"
            >
              Eventos que já aconteceram
              <ChevronDown
                className={clsx(
                  "size-4 transition-transform duration-200",
                  isPastOpen && "rotate-180",
                )}
                aria-hidden
              />
            </button>
            {isPastOpen && (
              <PastEvents
                bounds={bounds}
                query={query}
                onSelect={(event) => onEventSelect(event, true)}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** Loaded only when opened: past events in the visible area. */
function PastEvents({
  bounds,
  query,
  onSelect,
}: {
  bounds: MapBounds | null;
  query: string;
  onSelect: (event: MappedEvent) => void;
}) {
  const { data, isLoading } = useEvents({
    page: 1,
    limit: 50,
    period: "past",
  });

  if (isLoading) {
    return <p className="px-2 py-3 text-sm text-green-200">Carregando…</p>;
  }

  const pastEvents = (data?.data ?? []).filter(
    (event): event is MappedEvent =>
      hasCoordinates(event) &&
      bounds !== null &&
      isInBounds(bounds, event.lat, event.lng) &&
      eventMatchesQuery(event, query),
  );

  if (pastEvents.length === 0) {
    return (
      <p className="px-2 py-3 text-sm text-green-200">
        Nenhum evento passado nesta área.
      </p>
    );
  }

  return (
    <ul className="flex flex-col opacity-80">
      {pastEvents.map((event) => (
        <li key={`past-${event.id}`}>
          <EventRow event={event} onSelect={() => onSelect(event)} />
        </li>
      ))}
    </ul>
  );
}

function ResultsGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-1 mb-3">
      <h3 className="px-2 pb-1 text-[11px] font-bold tracking-[0.12em] text-green-200 uppercase">
        {title}
      </h3>
      <ul className="flex flex-col">{children}</ul>
    </div>
  );
}

const rowClassName =
  "flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition-[background-color,scale] duration-150 hover:bg-green-100 active:scale-[0.98]";

function EventRow({
  event,
  onSelect,
}: {
  event: DirectoryEvent;
  onSelect: () => void;
}) {
  return (
    <button type="button" onClick={onSelect} className={rowClassName}>
      <EventDateBadge event={event} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-green-500">
          {event.title}
        </span>
        <span className="block truncate text-xs text-green-200">
          {event.monthly ? "Todo mês · " : ""}
          {event.city ?? event.location}
        </span>
      </span>
    </button>
  );
}

/** Day and month of an event, or its day of the month when it repeats. */
export function EventDateBadge({ event }: { event: DirectoryEvent }) {
  const date = new Date(event.date);

  return (
    <span className="flex size-11 shrink-0 flex-col items-center justify-center rounded-xl bg-green-500 text-white">
      {event.monthly ? (
        <>
          <Repeat2 className="size-3.5" aria-hidden />
          <span className="text-[10px] leading-tight font-bold">
            dia {date.getUTCDate()}
          </span>
        </>
      ) : (
        <>
          <span className="text-base leading-none font-bold tabular-nums">
            {date.getUTCDate()}
          </span>
          <span className="text-[10px] leading-tight font-bold uppercase">
            {SHORT_MONTH.format(date).replace(".", "")}
          </span>
        </>
      )}
    </span>
  );
}

function PlaceRow({
  place,
  distance,
  onSelect,
}: {
  place: Place;
  distance: number | null;
  onSelect: () => void;
}) {
  const Icon = CATEGORY_ICONS[place.category];

  return (
    <button type="button" onClick={onSelect} className={rowClassName}>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-500">
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold text-green-500">
          {place.name}
        </span>
        <span className="block truncate text-xs text-green-200">
          {CATEGORY_SINGULAR_LABELS[place.category]} · {DIET_LABELS[place.diet]}
        </span>
      </span>
      {distance !== null && (
        <span className="shrink-0 text-xs font-semibold text-green-200 tabular-nums">
          {DISTANCE.format(distance)} km
        </span>
      )}
    </button>
  );
}
