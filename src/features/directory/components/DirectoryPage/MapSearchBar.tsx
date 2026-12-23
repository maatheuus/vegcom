import clsx from "clsx";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useRef } from "react";
import { CATEGORY_LABELS } from "../../constants";
import type { PlaceCategory } from "../../types";
import type { MapContentFilter } from "../MapFilters";

interface MapSearchBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  onSubmit: () => void;
  content: MapContentFilter;
  selectedCategory: PlaceCategory | "all";
  categories: PlaceCategory[];
  onShowContent: (
    content: MapContentFilter,
    category?: PlaceCategory | "all",
  ) => void;
  activeFilterCount: number;
  onOpenFilters: () => void;
  resultCount: number;
  onClearAll: () => void;
}

/** Phone only: search, filters button and content chips over the map. */
export function MapSearchBar({
  query,
  onQueryChange,
  onSubmit,
  content,
  selectedCategory,
  categories,
  onShowContent,
  activeFilterCount,
  onOpenFilters,
  resultCount,
  onClearAll,
}: MapSearchBarProps) {
  const chipsRef = useRef<HTMLDivElement>(null);
  // Fingers scroll the chips natively; a mouse (narrow desktop window) drags
  // them, and the click that ends a drag must not pick a chip.
  const mouseDrag = useRef<{
    startX: number;
    startScroll: number;
    moved: boolean;
  } | null>(null);
  const chips: {
    key: string;
    label: string;
    isActive: boolean;
    onSelect: () => void;
  }[] = [
    {
      key: "all",
      label: "Tudo",
      isActive: content === "all",
      onSelect: () => onShowContent("all"),
    },
    {
      key: "events",
      label: "Eventos",
      isActive: content === "events",
      onSelect: () => onShowContent("events"),
    },
    {
      key: "places",
      label: "Locais",
      isActive: content === "places" && selectedCategory === "all",
      onSelect: () => onShowContent("places"),
    },
    ...categories.map((category) => ({
      key: category,
      label: CATEGORY_LABELS[category],
      isActive: content === "places" && selectedCategory === category,
      onSelect: () => onShowContent("places", category),
    })),
  ];

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[1001] flex flex-col gap-2 pt-3 md:hidden">
      <div className="flex gap-2 px-3">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            // Closes the phone keyboard so the results are visible.
            (document.activeElement as HTMLElement | null)?.blur();
            onSubmit();
          }}
          className="pointer-events-auto relative flex-1"
        >
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-green-200"
            aria-hidden
          />
          <input
            type="search"
            enterKeyHint="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Buscar local ou cidade"
            aria-label="Buscar local ou cidade"
            className="h-11 w-full rounded-full border border-green-200 bg-white pr-10 pl-10 text-sm font-semibold text-green-500 shadow-[0_8px_24px_rgba(27,78,48,0.16)] outline-none placeholder:font-normal placeholder:text-green-200 focus-visible:ring-2 focus-visible:ring-green-200 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Limpar busca"
              className="absolute top-1/2 right-1 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-green-200 transition-[background-color,color] duration-150 hover:bg-green-100 hover:text-green-500"
            >
              <X className="size-4" aria-hidden />
            </button>
          )}
        </form>
        <button
          type="button"
          onClick={onOpenFilters}
          aria-label={
            activeFilterCount > 0
              ? `Filtros, ${activeFilterCount} ativo${activeFilterCount > 1 ? "s" : ""}`
              : "Filtros"
          }
          className="pointer-events-auto relative flex size-11 shrink-0 items-center justify-center rounded-full border border-green-200 bg-white text-green-500 shadow-[0_8px_24px_rgba(27,78,48,0.16)] transition-[background-color,scale] duration-150 hover:bg-green-100 active:scale-[0.96]"
        >
          <SlidersHorizontal className="size-4" aria-hidden />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-green-500 text-[10px] font-bold text-white tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Fades out on the right so a cut-off chip reads as "scroll for more". */}
      <div
        ref={chipsRef}
        onWheel={(event) => {
          if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
            event.currentTarget.scrollLeft += event.deltaY;
          }
        }}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse" || event.button !== 0) return;
          mouseDrag.current = {
            startX: event.clientX,
            startScroll: event.currentTarget.scrollLeft,
            moved: false,
          };
        }}
        onPointerMove={(event) => {
          const drag = mouseDrag.current;
          if (!drag) return;
          const distance = event.clientX - drag.startX;
          if (!drag.moved && Math.abs(distance) < 5) return;
          if (!drag.moved) {
            drag.moved = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          event.currentTarget.scrollLeft = drag.startScroll - distance;
        }}
        onPointerUp={() => {
          if (!mouseDrag.current?.moved) mouseDrag.current = null;
        }}
        onClickCapture={(event) => {
          if (mouseDrag.current?.moved) {
            event.preventDefault();
            event.stopPropagation();
          }
          mouseDrag.current = null;
        }}
        className="hidden-scrollbar pointer-events-auto flex gap-1.5 overflow-x-auto px-3 pb-1 [mask-image:linear-gradient(to_right,black_85%,transparent)] select-none"
      >
        {chips.map((chip) => (
          <button
            key={chip.key}
            type="button"
            aria-pressed={chip.isActive}
            onClick={chip.onSelect}
            className={clsx(
              "min-h-9 shrink-0 rounded-full border px-3.5 text-xs font-bold whitespace-nowrap shadow-[0_6px_16px_rgba(27,78,48,0.12)] transition-[background-color,color,scale] duration-150 active:scale-[0.96]",
              chip.isActive
                ? "border-green-500 bg-green-500 text-white"
                : "border-green-200 bg-white text-green-500 hover:bg-green-100",
            )}
          >
            {chip.label}
          </button>
        ))}
        {/* Keeps the last chip clear of the fade. */}
        <span className="w-8 shrink-0" aria-hidden />
      </div>

      {resultCount === 0 && (
        <div className="pointer-events-auto mx-3 flex items-center justify-between gap-3 rounded-2xl border border-green-200 bg-white px-4 py-2.5 shadow-[0_8px_24px_rgba(27,78,48,0.16)]">
          <p className="text-sm font-semibold text-green-500">
            {query.trim()
              ? `Nada encontrado para “${query.trim()}”`
              : "Nada com esses filtros"}
          </p>
          <button
            type="button"
            onClick={() => {
              onClearAll();
              // Brings "Tudo", the chip that is now active, back into view.
              chipsRef.current?.scrollTo({ left: 0, behavior: "smooth" });
            }}
            className="shrink-0 text-xs font-bold text-green-200 underline underline-offset-2"
          >
            Limpar
          </button>
        </div>
      )}
    </div>
  );
}
