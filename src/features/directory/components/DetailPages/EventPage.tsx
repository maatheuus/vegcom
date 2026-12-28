"use client";

import clsx from "clsx";
import { useRouter } from "next/navigation";
import type { DirectoryEvent } from "../../types";
import { EventDetails } from "../DirectoryPage/MapResultsDetails";
import { EventDateBadge } from "../DirectoryPage/MapResultsSheet";
import { LocationMap } from "./LocationMap";

export function EventPage({
  event,
  isPast,
}: {
  event: DirectoryEvent;
  isPast: boolean;
}) {
  const router = useRouter();
  const hasLocation = event.lat != null && event.lng != null;

  return (
    <div
      className={clsx(
        "grid gap-6 md:gap-8",
        hasLocation ? "md:grid-cols-2" : "max-w-2xl",
      )}
    >
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex items-center gap-3 px-2">
          <EventDateBadge event={event} />
          <h1 className="font-maitree min-w-0 text-2xl leading-tight font-bold text-balance break-words text-green-500 md:text-3xl">
            {event.title}
          </h1>
        </div>
        <EventDetails
          event={event}
          isPast={isPast}
          onDeleted={() => router.push("/explore")}
        />
      </div>

      {event.lat != null && event.lng != null && (
        <LocationMap
          lat={event.lat}
          lng={event.lng}
          event={event}
          exploreHref={`/explore?event=${event.id}`}
        />
      )}
    </div>
  );
}
