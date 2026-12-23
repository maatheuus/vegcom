import { Navigation } from "lucide-react";

interface PlaceDetailActionsProps {
  directionsUrl?: string;
  onReport?: () => void;
}

export function PlaceDetailActions({
  directionsUrl,
  onReport,
}: PlaceDetailActionsProps) {
  return (
    <div className="flex flex-col gap-3">
      {directionsUrl && (
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-green-500 px-4 text-sm font-bold text-white transition-[background-color,scale] duration-150 hover:bg-green-200 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.96]"
        >
          <Navigation className="h-4 w-4" aria-hidden />
          Como chegar
        </a>
      )}

      {onReport && (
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
