"use client";

import clsx from "clsx";
import { useEffect } from "react";
import styles from "../../directory.module.css";
import { haversineDistance } from "../../hooks/haversineDistance";
import { sharePlace } from "../../hooks/eventActions";
import type { Place } from "../../types";
import { getGoogleMapsDirectionsUrl } from "../../utils/googleMaps";
import { PlaceDetailActions } from "./PlaceDetailActions";
import { PlaceDetailHeader } from "./PlaceDetailHeader";
import {
  AboutSection,
  CATEGORY_ICONS,
} from "../DirectoryPage/MapResultsDetails";
import { PlaceInfoList } from "./PlaceInfoList";
import { PlaceOwnerNotice } from "./PlaceOwnerNotice";

interface PlaceDetailPanelProps {
  place: Place | null;
  onClose: () => void;
  onReport: () => void;
  userPosition?: [number, number] | null;
}

/** Desktop only: floats over the map. Phones use the results sheet instead. */
export function PlaceDetailPanel({
  place,
  onClose,
  onReport,
  userPosition,
}: PlaceDetailPanelProps) {
  // A API só devolve locais pendentes/recusados para quem os criou.
  const isOwnDraft =
    place?.status === "pending" || place?.status === "rejected";

  useEffect(() => {
    if (!place) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [place, onClose]);

  if (!place) return null;

  return (
    <div
      className={clsx(
        styles.modalEnter,
        "absolute top-4 right-4 z-[2000] flex max-h-[calc(100%-2rem)] w-[min(25rem,calc(100%-2rem))] flex-col overflow-hidden rounded-[1.75rem]! bg-white shadow-[0_0_0_1px_rgba(27,78,48,0.06),0_4px_12px_rgba(27,78,48,0.08),0_20px_48px_rgba(27,78,48,0.2)]",
      )}
      role="dialog"
      aria-label={`Detalhes de ${place.name}`}
    >
      <PlaceDetailHeader
        place={place}
        icon={CATEGORY_ICONS[place.category]}
        distanceKm={
          userPosition
            ? haversineDistance(
                userPosition[0],
                userPosition[1],
                place.lat,
                place.lng,
              )
            : undefined
        }
        onClose={onClose}
      />

      <div className="hidden-scrollbar flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-5 py-5">
        {isOwnDraft && (
          <PlaceOwnerNotice key={place.id} place={place} onDeleted={onClose} />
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

        <PlaceInfoList details={place.details} variant="plain" />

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
            className="-my-2 min-h-10 w-fit text-xs font-medium text-green-200 underline underline-offset-4 hover:text-green-500"
          >
            Sugerir alteração ou informar problema
          </button>
        )}
      </div>

      {place.status !== "rejected" && (
        <PlaceDetailActions
          place={place}
          directionsUrl={getGoogleMapsDirectionsUrl({
            lat: place.lat,
            lng: place.lng,
            fallbackDestination: place.details.address ?? place.name,
          })}
          onShare={isOwnDraft ? undefined : () => sharePlace(place)}
        />
      )}
    </div>
  );
}
