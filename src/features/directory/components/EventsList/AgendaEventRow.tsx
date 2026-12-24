import clsx from "clsx";
import { ChevronRight } from "lucide-react";
import type { DirectoryEvent } from "../../types";
import { EventDateBadge } from "../DirectoryPage/MapResultsSheet";
import { EventOwnerMenu } from "./EventOwnerMenu";

const DISTANCE = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });

interface AgendaEventRowProps {
  event: DirectoryEvent;
  distanceKm: number | null;
  isOwner: boolean;
  isSelected: boolean;
  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function AgendaEventRow({
  event,
  distanceKm,
  isOwner,
  isSelected,
  onOpen,
  onEdit,
  onDelete,
}: AgendaEventRowProps) {
  // A API só devolve eventos pendentes/recusados para quem os criou.
  const isRejected = event.status === "rejected";

  return (
    <li className="relative">
      <button
        type="button"
        onClick={onOpen}
        aria-current={isSelected || undefined}
        className={clsx(
          "flex w-full items-center gap-3 rounded-2xl border py-2.5 pl-2.5 text-left transition-[background-color,border-color,scale] duration-150 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none active:scale-[0.99]",
          isSelected
            ? "border-green-500 bg-green-100"
            : "border-green-100 bg-white hover:bg-green-100/60",
          isOwner ? "pr-12" : "pr-3",
        )}
      >
        <EventDateBadge event={event} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-green-500">
            {event.title}
          </span>
          <span className="block truncate text-xs text-green-200">
            {event.monthly ? "Todo mês · " : ""}
            {event.city ?? event.location}
            {distanceKm !== null && ` · ${DISTANCE.format(distanceKm)} km`}
          </span>
          {isRejected && (
            <span className="mt-1 inline-block rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-800">
              Não aprovado · só você vê
            </span>
          )}
        </span>
        {!isOwner && (
          <ChevronRight
            className="size-4 shrink-0 text-green-200"
            aria-hidden
          />
        )}
      </button>
      {isOwner && (
        <EventOwnerMenu
          onEdit={isRejected ? undefined : onEdit}
          onDelete={onDelete}
        />
      )}
    </li>
  );
}
