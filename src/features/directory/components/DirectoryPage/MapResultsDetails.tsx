import { cn } from "@/shared/lib/utils";
import clsx from "clsx";
import {
  CalendarDays,
  CalendarPlus,
  Coffee,
  Croissant,
  ExternalLink,
  MapPin,
  Navigation,
  Share2,
  ShoppingBag,
  Store,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { CATEGORY_SINGULAR_LABELS } from "../../constants";
import {
  addToCalendar,
  shareEvent,
  sharePlace,
} from "../../hooks/eventActions";
import { haversineDistance } from "../../hooks/haversineDistance";
import type { DirectoryEvent, Place, PlaceCategory } from "../../types";
import { getGoogleMapsDirectionsUrl } from "../../utils/googleMaps";
import { DietTag } from "../DietTag";
import { EventOwnerNotice } from "../EventOwnerNotice";
import { formatEventDate } from "../EventsList/EventDetailsDialog";
import { STATUS_CONFIG } from "../PlaceDetailPanel/PlaceDetailHeader";
import { PlaceInfoList } from "../PlaceDetailPanel/PlaceInfoList";
import { PlaceOwnerNotice } from "../PlaceDetailPanel/PlaceOwnerNotice";
import { SaveButton } from "../SaveButton";

export const CATEGORY_ICONS: Record<PlaceCategory, LucideIcon> = {
  restaurant: UtensilsCrossed,
  market: ShoppingBag,
  bakery: Croissant,
  cafe: Coffee,
  entrepreneur: Store,
  other: MapPin,
};

const primaryActionClassName =
  "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-green-500 px-4 text-sm font-bold text-white transition-[background-color,scale] duration-150 hover:bg-green-200 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.96]";

/** Phone results sheet: one place, with "Como chegar" as the main action. */
export function PlaceDetails({
  place,
  userPosition,
  onReport,
  onDeleted,
}: {
  place: Place;
  userPosition: [number, number] | null;
  onReport: () => void;
  onDeleted: () => void;
}) {
  // A API só devolve locais pendentes/recusados para quem os criou.
  const isOwnDraft = place.status === "pending" || place.status === "rejected";
  const Icon = CATEGORY_ICONS[place.category];
  const status = STATUS_CONFIG[place.status];

  return (
    <div className="flex flex-col gap-4 px-2 pb-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-500">
          <Icon className="size-3" aria-hidden />
          {CATEGORY_SINGULAR_LABELS[place.category]}
        </span>
        <DietTag diet={place.diet} />
        {place.status !== "active" && (
          <span
            className={clsx(
              "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
              status.className,
            )}
          >
            {status.label}
          </span>
        )}
        {userPosition && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-200 tabular-nums">
            <Navigation className="size-3" aria-hidden />
            {haversineDistance(
              userPosition[0],
              userPosition[1],
              place.lat,
              place.lng,
            )}{" "}
            km de você
          </span>
        )}
      </div>

      {isOwnDraft && (
        <PlaceOwnerNotice key={place.id} place={place} onDeleted={onDeleted} />
      )}
      {place.verification === "needs_review" && (
        <p
          className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-800"
          role="status"
        >
          Relatos recentes indicam que este lugar pode ter mudado. Estamos
          verificando.
        </p>
      )}

      <PlaceInfoList details={place.details} />

      {place.status !== "rejected" && (
        <div className="flex gap-2">
          <a
            href={getGoogleMapsDirectionsUrl({
              lat: place.lat,
              lng: place.lng,
              fallbackDestination: place.details.address ?? place.name,
            })}
            target="_blank"
            rel="noopener noreferrer"
            className={primaryActionClassName}
          >
            <Navigation className="size-4" aria-hidden />
            Como chegar
          </a>
          <SaveButton kind="places" item={place} />
          {!isOwnDraft && (
            <button
              type="button"
              onClick={() => sharePlace(place)}
              aria-label="Compartilhar local"
              className={cn(eventSecondaryClassName, "w-11 px-0")}
            >
              <Share2 className="size-4" aria-hidden />
            </button>
          )}
        </div>
      )}

      {place.details.description && (
        <AboutSection description={place.details.description} />
      )}

      {!!place.details.tags?.length && (
        <div className="flex flex-wrap gap-1.5" role="list" aria-label="Tags">
          {place.details.tags.map((tag) => (
            <span
              key={tag}
              role="listitem"
              className="rounded-full border border-green-100 bg-white px-2.5 py-1 text-xs font-medium text-green-500"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {!isOwnDraft && (
        <button
          type="button"
          onClick={onReport}
          className="mx-auto min-h-10 px-3 text-xs font-bold text-green-200 underline underline-offset-2 hover:text-green-500"
        >
          Sugerir alteração ou informar problema
        </button>
      )}
    </div>
  );
}

/** Phone results sheet: one event, with its actions. */
const eventPrimaryClassName =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-green-500 px-4 text-sm font-bold text-white transition-[background-color,scale] duration-150 hover:bg-green-200 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.96]";
const eventSecondaryClassName =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-green-200 bg-white px-4 text-sm font-bold text-green-500 transition-[background-color,scale] duration-150 hover:bg-green-100 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.96]";

/** One event's details: in the map's sheet, the agenda's panel and its sheet. */
export function EventDetails({
  event,
  isPast,
  onViewOnMap,
  onDeleted,
}: {
  event: DirectoryEvent;
  isPast: boolean;
  /** Agenda only: opens the map on this event. */
  onViewOnMap?: () => void;
  onDeleted?: () => void;
}) {
  // A API só devolve eventos pendentes/recusados para quem os criou.
  const isDraft = event.status === "pending" || event.status === "rejected";
  const hasActions = !isDraft && !isPast;
  const hasAbout = Boolean(event.description || event.link);

  return (
    // In a wide panel, save and share move up into the info card's corner.
    <div className="@container flex flex-col gap-4 px-2 pb-4">
      <div className="relative flex flex-col gap-4">
        <dl
          className={clsx(
            "flex flex-col gap-2 rounded-2xl bg-green-100/70 px-4 py-3 text-sm text-green-500",
            hasActions && "@md:pr-32",
          )}
        >
          <div className="flex items-start gap-2.5">
            <dt className="sr-only">Quando</dt>
            <CalendarDays className="mt-0.5 size-4 shrink-0" aria-hidden />
            <dd className="font-semibold">{formatEventDate(event)}</dd>
          </div>
          <div className="flex items-start gap-2.5">
            <dt className="sr-only">Onde</dt>
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
            <dd className="flex min-w-0 flex-col items-start gap-0.5">
              <span className="break-words">{event.location}</span>
              {onViewOnMap && (
                <button
                  type="button"
                  onClick={onViewOnMap}
                  className="min-h-8 text-xs font-bold text-green-500 underline decoration-green-200 underline-offset-4"
                >
                  Ver no mapa
                </button>
              )}
            </dd>
          </div>
        </dl>

        {isDraft ? (
          <EventOwnerNotice event={event} onDeleted={onDeleted} />
        ) : isPast ? (
          <p className="text-sm text-green-200">Este evento já aconteceu.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => addToCalendar(event)}
              className={clsx(
                eventPrimaryClassName,
                "w-[calc(100%-3.25rem)] @md:w-auto @md:flex-1",
              )}
            >
              <CalendarPlus className="size-4" aria-hidden />
              Adicionar na agenda
            </button>
            <SaveButton
              kind="events"
              item={event}
              className="@md:absolute @md:top-3.5 @md:right-16"
            />
            <a
              href={getGoogleMapsDirectionsUrl({
                lat: event.lat,
                lng: event.lng,
                fallbackDestination: event.location,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className={clsx(eventSecondaryClassName, "flex-1")}
            >
              <Navigation className="size-4" aria-hidden />
              Como chegar
            </a>
            <button
              type="button"
              onClick={() => shareEvent(event)}
              aria-label="Compartilhar evento"
              className={cn(
                eventSecondaryClassName,
                "w-11 px-0 @md:absolute @md:top-3.5 @md:right-3.5",
              )}
            >
              <Share2 className="size-4" aria-hidden />
            </button>
          </div>
        )}
      </div>

      {hasAbout && (
        <AboutSection description={event.description}>
          {event.link && (
            <a
              href={event.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 w-fit items-center gap-1 text-xs font-bold break-all text-green-500 underline decoration-green-200 underline-offset-4"
            >
              Saiba mais
              <ExternalLink className="size-3.5 shrink-0" aria-hidden />
            </a>
          )}
        </AboutSection>
      )}
    </div>
  );
}

/** "Sobre": the description of a place or an event, in every details view. */
export function AboutSection({
  description,
  children,
}: {
  description?: string | null;
  children?: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="text-xs font-bold tracking-[0.14em] text-green-200 uppercase">
        Sobre
      </h3>
      {description && (
        <p className="text-sm leading-relaxed whitespace-pre-line text-green-500">
          {description}
        </p>
      )}
      {children}
    </section>
  );
}
