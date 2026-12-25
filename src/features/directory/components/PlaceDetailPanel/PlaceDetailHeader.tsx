import clsx from "clsx";
import { Navigation, X, type LucideIcon } from "lucide-react";
import { CATEGORY_SINGULAR_LABELS } from "../../constants";
import type { Place, PlaceStatus } from "../../types";
import { DietTag } from "../DietTag";
import { FullPageLink } from "../FullPageLink";

export const STATUS_CONFIG: Record<
  PlaceStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Aguardando aprovação",
    className: "bg-amber-100 text-amber-700",
  },
  rejected: { label: "Não aprovado", className: "bg-red-100 text-red-700" },
  active: { label: "Ativo", className: "bg-green-100 text-green-500" },
  closed: { label: "Fechado", className: "bg-red-100 text-red-700" },
  moved: {
    label: "Mudou de endereço",
    className: "bg-amber-100 text-amber-700",
  },
  no_longer_vegan: {
    label: "Sem opções veganas",
    className: "bg-red-100 text-red-700",
  },
};

interface PlaceDetailHeaderProps {
  place: Place;
  icon: LucideIcon;
  /** Distance from the user, when they shared their location. */
  distanceKm?: number;
  onClose: () => void;
}

export function PlaceDetailHeader({
  place,
  icon: Icon,
  distanceKm,
  onClose,
}: PlaceDetailHeaderProps) {
  const status = STATUS_CONFIG[place.status];

  return (
    <div className="flex shrink-0 flex-col gap-4 bg-green-100 px-5 pt-5 pb-5">
      <div className="flex items-center gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-green-500 shadow-[0_1px_2px_rgba(27,78,48,0.08),0_4px_12px_rgba(27,78,48,0.08)]">
          <Icon className="size-5" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-sm font-bold text-green-500">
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
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex size-10 shrink-0 items-center justify-center self-start rounded-full text-green-500 transition-[background-color,scale] duration-150 hover:bg-white focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none active:scale-[0.96]"
          aria-label="Fechar"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-maitree line-clamp-2 min-w-0 text-2xl leading-tight font-bold text-balance text-green-500">
            {place.name}
          </h2>
          <FullPageLink kind="places" item={place} />
        </div>
        {distanceKm !== undefined && (
          <p className="flex items-center gap-1.5 text-sm font-medium text-green-200 tabular-nums">
            <Navigation className="size-3.5" aria-hidden />A {distanceKm} km de
            você
          </p>
        )}
      </div>
    </div>
  );
}
