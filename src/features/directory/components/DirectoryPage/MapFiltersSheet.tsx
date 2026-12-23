import clsx from "clsx";
import { Drawer } from "vaul";
import { DIET_LABELS, NEARBY_PLACES_RADIUS_KM } from "../../constants";
import type { FilterDiet } from "../../types";
import type { PlaceDistanceFilter } from "../MapFilters";

interface MapFiltersSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  selectedDiet: FilterDiet;
  onDietChange: (diet: FilterDiet) => void;
  selectedDistance: PlaceDistanceFilter;
  onDistanceChange: (distance: PlaceDistanceFilter) => void;
  months: { value: string; label: string }[];
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  activeFilterCount: number;
  onClear: () => void;
  resultCount: number;
}

/** Phone only: every map filter in one sheet, applied as soon as it's tapped. */
export function MapFiltersSheet({
  isOpen,
  onOpenChange,
  selectedDiet,
  onDietChange,
  selectedDistance,
  onDistanceChange,
  months,
  selectedMonth,
  onMonthChange,
  activeFilterCount,
  onClear,
  resultCount,
}: MapFiltersSheetProps) {
  return (
    <Drawer.Root open={isOpen} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        {/* Above Leaflet's panes and controls (z-index up to 1000). */}
        <Drawer.Overlay className="fixed inset-0 z-[2000] bg-black/25" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-[2000] flex max-h-[88dvh] flex-col rounded-t-[1.75rem] border border-b-0 border-green-200 bg-green-50 outline-none">
          <div
            className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-green-200/70"
            aria-hidden
          />
          <div className="flex items-center justify-between px-5 pt-3 pb-1">
            <Drawer.Title className="font-maitree text-lg font-bold text-green-500">
              Filtros
            </Drawer.Title>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="min-h-9 rounded-full px-3 text-xs font-bold text-green-200 underline underline-offset-2"
              >
                Limpar
              </button>
            )}
          </div>
          <Drawer.Description className="sr-only">
            Filtre os locais e eventos mostrados no mapa.
          </Drawer.Description>

          <div className="flex flex-col gap-5 overflow-y-auto px-5 pt-2 pb-4">
            <FilterGroup
              label="Dieta"
              value={selectedDiet}
              onChange={onDietChange}
              options={[
                { value: "all", label: "Todas" },
                { value: "fully_vegan", label: DIET_LABELS.fully_vegan },
                { value: "vegan_options", label: DIET_LABELS.vegan_options },
              ]}
            />
            <FilterGroup
              label="Distância"
              value={selectedDistance}
              onChange={onDistanceChange}
              options={[
                { value: "all", label: "Qualquer distância" },
                {
                  value: "nearby",
                  label: `Até ${NEARBY_PLACES_RADIUS_KM} km de mim`,
                },
              ]}
            />
            {months.length > 1 && (
              <FilterGroup
                label="Mês dos eventos"
                value={selectedMonth}
                onChange={onMonthChange}
                options={[{ value: "all", label: "Qualquer mês" }, ...months]}
              />
            )}
          </div>

          <div className="border-t border-green-100 px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="min-h-12 w-full rounded-full bg-green-500 text-sm font-bold text-white transition-[background-color,scale] duration-150 hover:bg-green-200 active:scale-[0.98]"
            >
              {resultCount === 0
                ? "Nenhum resultado"
                : `Ver ${resultCount} resultado${resultCount > 1 ? "s" : ""}`}
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

function FilterGroup<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-bold tracking-[0.12em] text-green-200 uppercase">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isActive = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(option.value)}
              className={clsx(
                "min-h-10 rounded-full border px-4 text-sm font-semibold transition-[background-color,color,scale] duration-150 first-letter:uppercase active:scale-[0.96]",
                isActive
                  ? "border-green-500 bg-green-500 text-white"
                  : "border-green-200 bg-white text-green-500 hover:bg-green-100",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
