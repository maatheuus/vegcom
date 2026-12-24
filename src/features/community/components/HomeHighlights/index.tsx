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
import { getNextOccurrence, getTodayInBrazil } from "./nextOccurrence";
import { getRelativeDay } from "./relativeDay";

// Rows on phones, columns from `md`. The 1px gap over the green background
// draws the dividers, so they stay right when the recipe is hidden.
// The negative margin absorbs part of the first post's own top spacing.
const LIST_CLASS =
  "mt-3 grid gap-px overflow-hidden rounded-2xl border border-green-100 bg-green-100 md:mt-4 md:-mb-2 md:auto-cols-fr md:grid-flow-col";

// From `lg` the right sidebar already lists recipes.
const RECIPE_CLASS = "lg:hidden";

const NEW_PLACE_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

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

  // The API also returns the viewer's own pending and rejected submissions.
  const today = getTodayInBrazil();
  const [nextEvent] =
    eventsResult.status === "fulfilled"
      ? eventsResult.value
          .filter((event) => event.status === "active")
          .map((event) => ({ event, date: getNextOccurrence(event, today) }))
          .filter(({ date }) => date >= today)
          .sort((a, b) => a.date.getTime() - b.date.getTime())
      : [];
  const [newestPlace] =
    placesResult.status === "fulfilled"
      ? placesResult.value
          .filter((place) => place.status === "active")
          .sort((a, b) => b.createdAt - a.createdAt)
      : [];
  // The recipe only fills the slot left by a missing event or place.
  const recipe =
    recipeResult.status === "fulfilled" && !(nextEvent && newestPlace)
      ? recipeResult.value?.data
      : undefined;

  if (!nextEvent && !newestPlace && !recipe) return null;

  const isNewPlace =
    newestPlace && Date.now() - newestPlace.createdAt < NEW_PLACE_WINDOW_MS;

  return (
    <nav
      aria-label="Destaques da comunidade"
      className={cn(LIST_CLASS, !nextEvent && !newestPlace && RECIPE_CLASS)}
    >
      {nextEvent && (
        <Highlight
          href={`/explore/events/${nextEvent.event.id}`}
          context={`${getRelativeDay(nextEvent.date, today)} · ${nextEvent.event.city || nextEvent.event.location}`}
          title={nextEvent.event.title}
          media={
            <span className="flex size-9 shrink-0 flex-col items-center justify-center rounded-[10px] bg-green-500 text-white">
              <span className="text-sm leading-none font-bold tabular-nums">
                {nextEvent.date.getUTCDate()}
              </span>
              <span className="text-[10px] leading-none font-bold uppercase">
                {monthFormatter.format(nextEvent.date).replace(".", "")}
              </span>
            </span>
          }
        />
      )}

      {newestPlace && (
        <Highlight
          href={`/explore/places/${newestPlace.id}`}
          context={`${isNewPlace ? "Lugar novo" : "No mapa"} · ${CATEGORY_SINGULAR_LABELS[newestPlace.category]}`}
          title={newestPlace.name}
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
    <Link
      href={href}
      className={cn(
        "font-maitree flex h-14 min-w-0 items-center gap-2.5 bg-white pr-3 pl-2.5 transition-colors hover:bg-green-50 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none focus-visible:ring-inset",
        className,
      )}
    >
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
