import { Navigation, Share2 } from "lucide-react";
import type { Place } from "../../types";
import { SaveButton } from "../SaveButton";

interface PlaceDetailActionsProps {
  place: Place;
  directionsUrl: string;
  onShare?: () => void;
}

export function PlaceDetailActions({
  place,
  directionsUrl,
  onShare,
}: PlaceDetailActionsProps) {
  return (
    <div className="flex shrink-0 gap-2 bg-white px-5 py-4 shadow-[0_-1px_0_rgba(27,78,48,0.08)]">
      <a
        href={directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-green-500 px-4 text-sm font-bold text-white transition-[background-color,scale] duration-150 hover:bg-green-200 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.96]"
      >
        <Navigation className="h-4 w-4" aria-hidden />
        Como chegar
      </a>
      <SaveButton kind="places" item={place} />
      {onShare && (
        <button
          type="button"
          onClick={onShare}
          aria-label="Compartilhar local"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-green-200 bg-white text-green-500 transition-[background-color,scale] duration-150 hover:bg-green-100 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.96]"
        >
          <Share2 className="h-4 w-4" aria-hidden />
        </button>
      )}
    </div>
  );
}
