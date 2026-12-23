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
import { addToCalendar, shareEvent } from "../../hooks/eventActions";
import { haversineDistance } from "../../hooks/haversineDistance";
import type { DirectoryEvent, Place, PlaceCategory } from "../../types";
import { getGoogleMapsDirectionsUrl } from "../../utils/googleMaps";
import { DietTag } from "../DietTag";
import { EventOwnerNotice } from "../EventOwnerNotice";
import { formatEventDate } from "../EventsList/EventDetailsDialog";
import { STATUS_CONFIG } from "../PlaceDetailPanel/PlaceDetailHeader";
import { PlaceInfoList } from "../PlaceDetailPanel/PlaceInfoList";
import { PlaceOwnerNotice } from "../PlaceDetailPanel/PlaceOwnerNotice";

export const CATEGORY_ICONS: Record<PlaceCategory, LucideIcon> = {
  restaurant: UtensilsCrossed,
  market: ShoppingBag,
  bakery: Croissant,
  cafe: Coffee,
  entrepreneur: Store,
  other: MapPin,
};

const primaryActionClassName =
  "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-green-500 px-4 text-sm font-bold text-white transition-[background-color,scale] duration-150 hover:bg-green-700 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.96]";
const secondaryActionClassName =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-green-200 bg-white px-4 text-sm font-bold text-green-500 transition-[background-color,scale] duration-150 hover:bg-green-100 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.96]";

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
        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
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
          className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm leading-relaxed text-amber-800"
          role="status"
        >
          Relatos recentes indicam que este lugar pode ter mudado. Estamos
          verificando.
        </p>
      )}

      {place.status !== "rejected" && (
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
      )}

      {place.details.description && (
        <p className="text-sm leading-relaxed text-green-800">
          {place.details.description}
        </p>
      )}

      <PlaceInfoList details={place.details} />

      {!!place.details.tags?.length && (
        <div className="flex flex-wrap gap-1.5" role="list" aria-label="Tags">
          {place.details.tags.map((tag) => (
            <span
              key={tag}
              role="listitem"
              className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-green-600"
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
export function EventDetails({
  event,
  isPast,
}: {
  event: DirectoryEvent;
  isPast: boolean;
}) {
  // A API só devolve eventos pendentes/recusados para quem os criou.
  const isDraft = event.status === "pending" || event.status === "rejected";

  return (
    <div className="flex flex-col gap-4 px-2 pb-4">
      <div className="space-y-1.5 text-sm font-medium text-green-500">
        <p className="flex items-center gap-2">
          <CalendarDays className="size-4 shrink-0" aria-hidden />
          {formatEventDate(event)}
        </p>
        <p className="flex items-start gap-2 break-words">
          <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
          {event.location}
        </p>
      </div>

      {isDraft ? (
        <EventOwnerNotice event={event} />
      ) : (
        !isPast && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => addToCalendar(event)}
              className={primaryActionClassName}
            >
              <CalendarPlus className="size-4" aria-hidden />
              Adicionar na agenda
            </button>
            <button
              type="button"
              onClick={() => shareEvent(event)}
              aria-label="Compartilhar evento"
              className={clsx(secondaryActionClassName, "w-12 px-0")}
            >
              <Share2 className="size-4" aria-hidden />
            </button>
          </div>
        )
      )}

      {!isDraft && !isPast && (
        <a
          href={getGoogleMapsDirectionsUrl({
            lat: event.lat,
            lng: event.lng,
            fallbackDestination: event.location,
          })}
          target="_blank"
          rel="noopener noreferrer"
          className={secondaryActionClassName}
        >
          <Navigation className="size-4" aria-hidden />
          Como chegar
        </a>
      )}

      <p className="text-sm leading-relaxed whitespace-pre-line text-green-800">
        {event.description || "Nenhuma descrição compartilhada."}
      </p>
      {event.link && (
        <a
          href={event.link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-1 text-xs font-bold break-all text-green-500 underline decoration-green-200 underline-offset-4"
        >
          <ExternalLink className="size-3.5 shrink-0" aria-hidden />
          Saiba mais
        </a>
      )}
    </div>
  );
}
