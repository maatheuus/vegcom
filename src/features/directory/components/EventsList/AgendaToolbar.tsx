import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/shared/ui/Select";
import clsx from "clsx";
import { ChevronDown, Plus, Search, X } from "lucide-react";
import { useDragScroll } from "../../hooks/useDragScroll";
import {
  type AgendaWhen,
  currentMonthKey,
  formatMonthKey,
  isMonthKey,
} from "./agendaFilters";

interface AgendaToolbarProps {
  query: string;
  onQueryChange: (query: string) => void;
  when: AgendaWhen;
  onWhenChange: (when: AgendaWhen) => void;
  monthKeys: string[];
  onAdd: () => void;
}

const chipClassName =
  "inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full border px-3.5 text-xs font-bold whitespace-nowrap transition-[background-color,color,scale] duration-150 active:scale-[0.96]";
const chipStateClassName = (isActive: boolean) =>
  isActive
    ? "border-green-500 bg-green-500 text-white"
    : "border-green-200 bg-white text-green-500 hover:bg-green-100";

/** Search, quick filters and the add button, pinned above the agenda. */
export function AgendaToolbar({
  query,
  onQueryChange,
  when,
  onWhenChange,
  monthKeys,
  onAdd,
}: AgendaToolbarProps) {
  const dragScroll = useDragScroll<HTMLDivElement>();
  const thisMonth = currentMonthKey();
  const otherMonths = monthKeys.filter((key) => key !== thisMonth);
  const pickedMonth = isMonthKey(when) && when !== thisMonth ? when : null;
  const chips = [
    { value: "all", label: "Todos" },
    { value: thisMonth, label: "Este mês" },
    { value: "monthly", label: "Mensais" },
    { value: "near", label: "Perto de mim" },
  ];

  return (
    <div className="sticky top-0 z-10 -mx-4 flex flex-col gap-2 bg-green-50 px-4 pt-3 pb-3 sm:-mx-8 sm:px-8 sm:pt-6">
      <div className="flex gap-2">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            // Closes the phone keyboard so the results are visible.
            (document.activeElement as HTMLElement | null)?.blur();
          }}
          className="relative flex-1 md:max-w-md"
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
            placeholder="Buscar evento ou cidade"
            aria-label="Buscar evento ou cidade"
            className="h-11 w-full rounded-full border border-green-200 bg-white pr-10 pl-10 text-sm font-semibold text-green-500 outline-none placeholder:font-normal placeholder:text-green-200 focus-visible:ring-2 focus-visible:ring-green-200 [&::-webkit-search-cancel-button]:hidden"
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
          onClick={onAdd}
          className="inline-flex size-11 shrink-0 items-center justify-center gap-2 rounded-full bg-green-500 text-sm font-bold text-white transition-[background-color,scale] duration-150 hover:bg-green-200 active:scale-[0.96] md:ml-auto md:w-auto md:px-5"
        >
          <Plus className="size-4" aria-hidden />
          <span className="max-md:sr-only">Adicionar evento</span>
        </button>
      </div>

      {/* Fades out on the right so a cut-off chip reads as "scroll for more". */}
      <div
        {...dragScroll}
        className="hidden-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 [mask-image:linear-gradient(to_right,black_85%,transparent)] select-none sm:-mx-8 sm:px-8 md:[mask-image:none]"
      >
        {chips.map((chip) => {
          const isActive = when === chip.value;
          return (
            <button
              key={chip.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onWhenChange(chip.value)}
              className={clsx(chipClassName, chipStateClassName(isActive))}
            >
              {chip.label}
            </button>
          );
        })}
        {otherMonths.length > 0 && (
          <Select
            value={pickedMonth ?? ""}
            onValueChange={(value) => onWhenChange(value)}
          >
            <SelectTrigger
              showIcon={false}
              aria-label="Escolher mês"
              className={clsx(
                chipClassName,
                "w-auto focus-visible:ring-2 focus-visible:ring-green-200",
                chipStateClassName(pickedMonth !== null),
              )}
            >
              {pickedMonth ? formatMonthKey(pickedMonth) : "Outro mês"}
              <ChevronDown className="size-3.5 text-current" aria-hidden />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-green-100 bg-white p-1 shadow-[0_8px_24px_rgba(27,78,48,0.12)]">
              {otherMonths.map((key) => (
                <SelectItem
                  key={key}
                  value={key}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-green-500 focus:bg-green-100 focus:text-green-500 data-[state=checked]:bg-green-100 data-[state=checked]:text-green-500"
                >
                  {formatMonthKey(key)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {/* Keeps the last chip clear of the fade. */}
        <span className="w-8 shrink-0 md:hidden" aria-hidden />
      </div>
    </div>
  );
}
