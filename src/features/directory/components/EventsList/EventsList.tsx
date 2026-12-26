"use client";

import { useGetUser } from "@/features/auth/api/queries/getAuthApiClient";
import clsx from "clsx";
import { ChevronDown, LocateFixed, MapIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useAllEvents } from "../../api/queries/getDirectoryApiClient";
import type { useGeolocation } from "../../hooks/useGeolocation";
import { useIsMobile } from "../../hooks/useIsMobile";
import { replaceUrlParams, useUrlParams } from "../../hooks/useUrlParams";
import type { DirectoryEvent } from "../../types";
import { AddEventModal } from "../AddEventModal/AddEventModal";
import { EventDetails } from "../DirectoryPage/MapResultsDetails";
import { FullPageLink } from "../FullPageLink";
import { AgendaEventRow } from "./AgendaEventRow";
import { AgendaToolbar } from "./AgendaToolbar";
import {
  distanceTo,
  getMonthKeys,
  groupByMonth,
  matchesAgenda,
  readWhen,
} from "./agendaFilters";
import { DeleteEventDialog } from "./DeleteEventDialog";
import { EventDetailsDialog } from "./EventDetailsDialog";
import { EventsEmptyState, EventsLoading } from "./EventsEmptyState";

interface EventsListProps {
  geolocation: ReturnType<typeof useGeolocation>;
  onViewOnMap: () => void;
  onViewEventOnMap: (event: DirectoryEvent) => void;
  /** Adding a place happens on the map. */
  onAddPlace: () => void;
}

export function EventsList({
  geolocation,
  onViewOnMap,
  onViewEventOnMap,
  onAddPlace,
}: EventsListProps) {
  const { searchParams } = useUrlParams();
  const upcoming = useAllEvents("upcoming");
  const past = useAllEvents("past");
  const { data: user } = useGetUser();
  const [query, setQuery] = useState(() => searchParams.get("search") ?? "");
  const [when, setWhen] = useState(() => readWhen(searchParams.get("when")));
  // null: follows the search (opens when only past events match).
  const [isPastOpen, setIsPastOpen] = useState<boolean | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<DirectoryEvent | null>(null);
  const [eventToDelete, setEventToDelete] = useState<DirectoryEvent | null>(
    null,
  );
  const [viewing, setViewing] = useState<{
    event: DirectoryEvent;
    isPast: boolean;
  } | null>(null);
  // An event link (?event=id) opens that event once the lists have loaded.
  const [linkedEventId, setLinkedEventId] = useState(() =>
    searchParams.get("event"),
  );
  const position = geolocation.position;
  // Beyond phones the chosen event shows beside the list, not in a sheet.
  const isWide = !useIsMobile();

  useEffect(() => {
    replaceUrlParams({
      search: query.trim() || null,
      when: when === "all" ? null : when,
      event: viewing ? String(viewing.event.id) : linkedEventId,
    });
  }, [query, when, viewing, linkedEventId]);

  const upcomingEvents =
    upcoming.data?.pages.flatMap((page) => page.data) ?? [];
  const pastEvents = past.data?.pages.flatMap((page) => page.data) ?? [];
  const isVisible = (event: DirectoryEvent) =>
    matchesAgenda(event, query, when, position);
  const isPending = (event: DirectoryEvent) => event.status === "pending";
  // A API só devolve eventos pendentes para quem os criou.
  const pendingEvents = [...upcomingEvents, ...pastEvents].filter(
    (event) => isPending(event) && isVisible(event),
  );
  const visibleUpcoming = upcomingEvents.filter(
    (event) => !isPending(event) && isVisible(event),
  );
  const visiblePast = pastEvents.filter(
    (event) => !isPending(event) && isVisible(event),
  );
  const hasAnyEvent = upcomingEvents.length > 0 || pastEvents.length > 0;
  const hasFilters = query.trim() !== "" || when !== "all";
  const isWaitingForLocation = when === "near" && position === null;
  const onlyPastMatches =
    hasFilters &&
    visibleUpcoming.length === 0 &&
    pendingEvents.length === 0 &&
    visiblePast.length > 0;
  const showPast = isPastOpen ?? onlyPastMatches;

  if (linkedEventId && !upcoming.isLoading && !past.isLoading) {
    setLinkedEventId(null);
    const upcomingMatch = upcomingEvents.find(
      (event) => String(event.id) === linkedEventId,
    );
    const pastMatch = pastEvents.find(
      (event) => String(event.id) === linkedEventId,
    );
    if (upcomingMatch) setViewing({ event: upcomingMatch, isPast: false });
    else if (pastMatch) {
      setViewing({ event: pastMatch, isPast: true });
      setIsPastOpen(true);
    }
  }

  const firstEvent = pendingEvents[0] ?? visibleUpcoming[0];
  const shown =
    viewing ?? (firstEvent ? { event: firstEvent, isPast: false } : null);

  const clearFilters = () => {
    setQuery("");
    setWhen("all");
  };

  const handleWhenChange = (next: string) => {
    if (next === "near" && position === null) geolocation.request();
    setWhen(next);
  };

  const renderRows = (events: DirectoryEvent[], isPast: boolean) => (
    <ul className="grid gap-2">
      {events.map((event) => (
        <AgendaEventRow
          key={event.id}
          event={event}
          distanceKm={distanceTo(event, position)}
          isOwner={event.userId === user?.id}
          isSelected={isWide && shown?.event.id === event.id}
          onOpen={() => setViewing({ event, isPast })}
          onEdit={() => setEditingEvent(event)}
          onDelete={() => setEventToDelete(event)}
        />
      ))}
    </ul>
  );

  const renderGroups = (events: DirectoryEvent[], isPast: boolean) =>
    groupByMonth(events).map((group) => (
      <section key={group.label} aria-label={group.label}>
        <h2 className="mb-2 text-xs font-bold tracking-[0.14em] text-green-200 uppercase">
          {group.label}
        </h2>
        {renderRows(group.events, isPast)}
      </section>
    ));

  const openAddEvent = () => setIsAddModalOpen(true);

  // Only upcoming events are on the map.
  const viewOnMapFor = (target: { event: DirectoryEvent; isPast: boolean }) =>
    !target.isPast && target.event.lat != null && target.event.lng != null
      ? () => onViewEventOnMap(target.event)
      : undefined;

  return (
    <div className="hidden-scrollbar h-full overflow-y-auto bg-green-50 px-4 pb-8 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <AgendaToolbar
          query={query}
          onQueryChange={setQuery}
          when={when}
          onWhenChange={handleWhenChange}
          monthKeys={getMonthKeys(upcomingEvents)}
          onAdd={openAddEvent}
        />

        {upcoming.isLoading ? (
          <EventsLoading />
        ) : !hasAnyEvent ? (
          <EventsEmptyState onAdd={openAddEvent} />
        ) : (
          <div className="md:grid md:grid-cols-2 md:items-start md:gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-8">
            <div className="flex flex-col gap-6 pt-1">
              <div className="flex items-center justify-between gap-3">
                <p
                  className="text-sm font-bold text-green-500"
                  aria-live="polite"
                >
                  {visibleUpcoming.length === 0
                    ? "Nenhum evento por vir"
                    : `${visibleUpcoming.length} evento${visibleUpcoming.length > 1 ? "s" : ""} por vir`}
                </p>
                <button
                  type="button"
                  onClick={onViewOnMap}
                  className="inline-flex min-h-9 items-center gap-1.5 text-xs font-bold text-green-500 underline decoration-green-200 underline-offset-4"
                >
                  <MapIcon className="size-3.5" aria-hidden />
                  Ver no mapa
                </button>
              </div>

              {isWaitingForLocation ? (
                <LocationNotice
                  state={geolocation.state}
                  onRequest={geolocation.request}
                />
              ) : (
                visibleUpcoming.length === 0 &&
                pendingEvents.length === 0 &&
                hasFilters && (
                  <div className="flex flex-col items-start gap-2 rounded-2xl border border-green-100 bg-white px-4 py-3">
                    <p className="text-sm text-green-500">
                      {onlyPastMatches
                        ? `Nenhum evento por vir${query.trim() ? ` para “${query.trim()}”` : " com esse filtro"}. ${visiblePast.length === 1 ? "1 que já aconteceu combina" : `${visiblePast.length} que já aconteceram combinam`}, logo abaixo.`
                        : query.trim()
                          ? `Nada encontrado para “${query.trim()}”.`
                          : "Nenhum evento com esse filtro."}
                    </p>
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="min-h-9 text-xs font-bold text-green-500 underline decoration-green-200 underline-offset-4"
                    >
                      Limpar filtros
                    </button>
                  </div>
                )
              )}

              {pendingEvents.length > 0 && (
                <section aria-label="Aguardando aprovação">
                  <h2 className="mb-2 text-xs font-bold tracking-[0.14em] text-amber-800 uppercase">
                    Aguardando aprovação
                  </h2>
                  {renderRows(pendingEvents, false)}
                </section>
              )}

              {renderGroups(visibleUpcoming, false)}

              {upcoming.hasNextPage && (
                <LoadMoreButton
                  isLoading={upcoming.isFetchingNextPage}
                  onClick={() => upcoming.fetchNextPage()}
                >
                  Carregar mais eventos
                </LoadMoreButton>
              )}

              {visiblePast.length > 0 && (
                <section className="border-t border-green-100 pt-4">
                  <button
                    type="button"
                    aria-expanded={showPast}
                    onClick={() => setIsPastOpen(!showPast)}
                    className="flex min-h-10 w-full items-center justify-between gap-3 text-left text-sm font-bold text-green-200 transition-colors hover:text-green-500"
                  >
                    Eventos que já aconteceram · {visiblePast.length}
                    <ChevronDown
                      className={clsx(
                        "size-4 transition-transform duration-200",
                        showPast && "rotate-180",
                      )}
                      aria-hidden
                    />
                  </button>
                  {showPast && (
                    <div className="mt-3 flex flex-col gap-6 opacity-75">
                      {renderGroups(visiblePast, true)}
                      {past.hasNextPage && (
                        <LoadMoreButton
                          isLoading={past.isFetchingNextPage}
                          onClick={() => past.fetchNextPage()}
                        >
                          Mostrar mais antigos
                        </LoadMoreButton>
                      )}
                    </div>
                  )}
                </section>
              )}
            </div>
            {isWide && shown && (
              <aside
                aria-label="Detalhes do evento"
                className="sticky top-36 max-h-[calc(100dvh-15rem)] overflow-y-auto rounded-3xl border border-green-100 bg-white p-6"
              >
                <div className="mb-3 flex items-baseline justify-between gap-4 px-2">
                  <h2 className="font-maitree min-w-0 text-xl leading-snug font-bold break-words text-green-500">
                    {shown.event.title}
                  </h2>
                  <FullPageLink kind="events" item={shown.event} />
                </div>
                <EventDetails
                  event={shown.event}
                  isPast={shown.isPast}
                  onViewOnMap={viewOnMapFor(shown)}
                />
              </aside>
            )}
          </div>
        )}
      </div>
      <AddEventModal
        isOpen={isAddModalOpen || Boolean(editingEvent)}
        event={editingEvent}
        onSwitchToPlace={onAddPlace}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingEvent(null);
        }}
      />
      <EventDetailsDialog
        event={isWide ? null : (viewing?.event ?? null)}
        isPast={viewing?.isPast ?? false}
        onClose={() => setViewing(null)}
        onViewOnMap={viewing ? viewOnMapFor(viewing) : undefined}
      />
      <DeleteEventDialog
        event={eventToDelete}
        onClose={() => setEventToDelete(null)}
      />
    </div>
  );
}

function LoadMoreButton({
  isLoading,
  onClick,
  children,
}: {
  isLoading: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      className="mx-auto min-h-11 rounded-full border border-green-200 bg-white px-5 text-sm font-bold text-green-500 transition-[background-color,scale] duration-150 hover:bg-green-100 active:scale-[0.98] disabled:opacity-60"
    >
      {isLoading ? "Carregando..." : children}
    </button>
  );
}

function LocationNotice({
  state,
  onRequest,
}: {
  state: ReturnType<typeof useGeolocation>["state"];
  onRequest: () => void;
}) {
  if (state === "loading" || state === "checking") {
    return <p className="text-sm text-green-200">Localizando você...</p>;
  }

  return (
    <div className="flex flex-col items-start gap-2 rounded-2xl border border-green-100 bg-white px-4 py-3">
      <p className="text-sm text-green-500">
        {state === "denied"
          ? "Sua localização está bloqueada no navegador. Libere o acesso para ver eventos perto de você."
          : "Precisamos da sua localização para mostrar eventos perto de você."}
      </p>
      <button
        type="button"
        onClick={onRequest}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-green-500 px-5 text-sm font-bold text-white transition-colors hover:bg-green-200"
      >
        <LocateFixed className="size-3.5" aria-hidden />
        Usar minha localização
      </button>
    </div>
  );
}
