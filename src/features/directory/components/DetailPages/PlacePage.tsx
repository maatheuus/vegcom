"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Place } from "../../types";
import { PlaceDetails } from "../DirectoryPage/MapResultsDetails";
import { ReportModal } from "../ReportModal";
import { LocationMap } from "./LocationMap";

export function PlacePage({ place }: { place: Place }) {
  const router = useRouter();
  const [isReportOpen, setIsReportOpen] = useState(false);

  return (
    <div className="grid gap-6 md:grid-cols-2 md:gap-8">
      <div className="flex min-w-0 flex-col gap-4">
        <h1 className="font-maitree px-2 text-2xl leading-tight font-bold text-balance break-words text-green-500 md:text-3xl">
          {place.name}
        </h1>
        <PlaceDetails
          place={place}
          userPosition={null}
          onReport={() => setIsReportOpen(true)}
          onDeleted={() => router.push("/explore")}
        />
      </div>

      <LocationMap
        lat={place.lat}
        lng={place.lng}
        place={place}
        exploreHref={`/explore?tab=map&place=${place.id}`}
      />

      {isReportOpen && (
        <ReportModal
          isOpen
          placeId={place.id}
          placeName={place.name}
          userPosition={null}
          onClose={() => setIsReportOpen(false)}
        />
      )}
    </div>
  );
}
