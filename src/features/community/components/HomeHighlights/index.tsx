import {
  getPlaces,
  getUpcomingEvents,
} from "@/features/directory/api/queries/getDirectoryApiServer";
import { CATEGORY_SINGULAR_LABELS } from "@/features/directory/constants";
import { getFeaturedRecipe } from "@/features/recipes/api/queries/getRecipesApiServer";
import { cn } from "@/shared/lib/utils";
import { Skeleton } from "@/shared/ui/skeleton";
import { MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { getTodayInBrazil } from "./nextOccurrence";
import { getRelativeDay } from "./relativeDay";
import { selectHighlights } from "./selectHighlights";

// Rows on phones, columns from `md`. The 1px gap over the green background
// draws the dividers, so they stay right when the recipe is hidden.
// The negative margin absorbs part of the first post's own top spacing.
const LIST_CLASS =
  "mt-3 grid gap-px overflow-hidden rounded-2xl border border-green-100 bg-green-100 md:mt-4 md:-mb-2 md:auto-cols-fr md:grid-flow-col";

const CELL_CLASS =
  "font-maitree flex min-w-0 items-center gap-2.5 bg-white transition-colors hover:bg-green-50 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none focus-visible:ring-inset";

// From `lg` the right sidebar already lists recipes.
const RECIPE_CLASS = "lg:hidden";

const MAX_SLOTS = 2;

const monthFormatter = new Intl.DateTimeFormat("pt-BR", {
  month: "short",
  timeZone: "UTC",
});

export default async function HomeHighlights() {
  const [eventsResult, placesResult, recipeResult] = await Promise.allSettled([
    getUpcomingEvents(),
    getPlaces(),
    getFeaturedRecipe("most_viewed_week"),
  ]);

  const today = getTodayInBrazil();
  const { events, moreEvents, place } = selectHighlights(
    eventsResult.status === "fulfilled" ? eventsResult.value : [],
    placesResult.status === "fulfilled" ? placesResult.value : [],
    today,
  );

  // The recipe only fills the slot left by a missing event or place.
  const filledSlots = events.length + (place ? 1 : 0);
  const recipe =
    recipeResult.status === "fulfilled" && filledSlots < MAX_SLOTS
      ? recipeResult.value?.data
      : undefined;

  if (!filledSlots && !recipe) return null;

  return (
    <nav
      aria-label="Destaques da comunidade"
      className={cn(
        LIST_CLASS,
        !filledSlots && RECIPE_CLASS,
        moreEvents > 0 && "md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]",
      )}
    >
      {events.map(({ event, date }) => (
        <Highlight
          key={event.id}
          href={`/explore/events/${event.id}`}
          context={`${getRelativeDay(date, today)} · ${event.city || event.location}`}
          title={event.title}
          media={
            <span className="flex size-9 shrink-0 flex-col items-center justify-center rounded-[10px] bg-green-500 text-white">
              <span className="text-sm leading-none font-bold tabular-nums">
                {date.getUTCDate()}
              </span>
              <span className="text-[10px] leading-none font-bold uppercase">
                {monthFormatter.format(date).replace(".", "")}
              </span>
            </span>
          }
        />
      ))}

      {moreEvents > 0 && (
        <Link
          href="/explore?tab=events"
          className={cn(
            CELL_CLASS,
            "h-11 justify-between px-3 md:h-14 md:flex-col md:items-start md:justify-center md:gap-0 md:px-4",
          )}
        >
          <span className="text-sm leading-tight font-bold text-green-500 tabular-nums">
            {moreEvents === 1 ? "Mais 1 evento" : `Mais ${moreEvents} eventos`}
          </span>
          <span className="text-xs leading-tight text-green-200">
            Ver agenda
          </span>
        </Link>
      )}

      {place && (
        <Highlight
          href={`/explore/places/${place.id}`}
          context={`Lugar novo · ${CATEGORY_SINGULAR_LABELS[place.category]}`}
          title={place.name}
          media={
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-green-100 text-green-500">
              <MapPin className="size-4" aria-hidden />
            </span>
          }
        />
      )}

      {recipe && (
        <Highlight
          href={`/recipes/${recipe.slug}`}
          context="Receita da semana"
          title={recipe.title}
          className={RECIPE_CLASS}
          media={
            <span className="relative size-9 shrink-0 overflow-hidden rounded-[10px] bg-green-100 outline -outline-offset-1 outline-black/10">
              {recipe.images?.[0] && (
                <Image
                  src={recipe.images[0]}
                  alt=""
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              )}
            </span>
          }
        />
      )}
    </nav>
  );
}

export function HomeHighlightsSkeleton() {
  return (
    <div className={LIST_CLASS} aria-hidden>
      {[0, 1].map((index) => (
        <div
          key={index}
          className="flex h-14 items-center gap-2.5 bg-white pr-3 pl-2.5"
        >
          <Skeleton className="size-9 shrink-0 rounded-[10px] bg-green-100" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-3/5 bg-green-100" />
            <Skeleton className="h-2.5 w-2/5 bg-green-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

interface HighlightProps {
  href: string;
  title: string;
  context: string;
  media: ReactNode;
  className?: string;
}

function Highlight({ href, title, context, media, className }: HighlightProps) {
  return (
    <Link href={href} className={cn(CELL_CLASS, "h-14 pr-3 pl-2.5", className)}>
      {media}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm leading-tight font-bold text-green-500">
          {title}
        </span>
        <span className="block truncate text-xs leading-tight text-green-200 tabular-nums">
          {context}
        </span>
      </span>
    </Link>
  );
}
