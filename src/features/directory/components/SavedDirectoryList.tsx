"use client";

import Button from "@/shared/ui/Button";
import EmptyState from "@/shared/ui/EmptyState";
import Loading from "@/shared/components/ui/Loadings/Loading";
import { CalendarHeart, MapPinned } from "lucide-react";
import Link from "next/link";
import { useSavedDirectory } from "../api/queries/getDirectoryApiClient";
import { CATEGORY_SINGULAR_LABELS, DIET_LABELS } from "../constants";
import type { DirectoryEvent, DirectoryItem, Place } from "../types";
import { CATEGORY_ICONS } from "./DirectoryPage/MapResultsDetails";
import { EventDateBadge } from "./DirectoryPage/MapResultsSheet";
import { formatEventDate } from "./EventsList/EventDetailsDialog";
import { SaveButton } from "./SaveButton";

const EMPTY_STATE = {
  places: {
    icon: <MapPinned />,
    title: "Nenhum lugar salvo",
    description: "Toque no coração de um lugar do mapa para guardar aqui.",
    action: "Ver mapa",
    href: "/explore?tab=map",
  },
  events: {
    icon: <CalendarHeart />,
    title: "Nenhum evento salvo",
    description: "Toque no coração de um evento da agenda para guardar aqui.",
    action: "Ver agenda",
    href: "/explore?tab=events",
  },
} as const;

/** Places or events the user saved, for the account's favorites. */
export function SavedDirectoryList({ kind }: { kind: DirectoryItem["kind"] }) {
  const { data: saved, isError, refetch } = useSavedDirectory();

  if (isError) {
    return (
      <EmptyState
        className="min-h-[300px] rounded-2xl border border-dashed border-green-200 bg-green-50/50"
        title="Não foi possível carregar seus favoritos"
        action={<Button onClick={() => refetch()}>Tentar novamente</Button>}
      />
    );
  }

  if (!saved) return <Loading size={24} color="green-500" />;

  if (saved[kind].length === 0) {
    const { icon, title, description, action, href } = EMPTY_STATE[kind];

    return (
      <EmptyState
        className="min-h-[300px] rounded-2xl border border-dashed border-green-200 bg-green-50/50"
        icon={icon}
        title={title}
        description={description}
        action={<Button.Link href={href}>{action}</Button.Link>}
      />
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      {kind === "places"
        ? saved.places.map((place) => (
            <SavedPlaceRow key={place.id} place={place} />
          ))
        : saved.events.map((event) => (
            <SavedEventRow key={event.id} event={event} />
          ))}
    </ul>
  );
}

const rowClassName =
  "flex items-center gap-2 rounded-2xl border border-green-200 bg-white p-3";
const linkClassName =
  "flex min-w-0 flex-1 items-center gap-3 rounded-xl focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:ring-offset-2 focus-visible:outline-none";

function SavedPlaceRow({ place }: { place: Place }) {
  const Icon = CATEGORY_ICONS[place.category];

  return (
    <li className={rowClassName}>
      <Link href={`/explore/places/${place.id}`} className={linkClassName}>
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-500">
          <Icon className="size-5" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-green-500">
            {place.name}
          </span>
          <span className="block truncate text-xs text-green-200">
            {CATEGORY_SINGULAR_LABELS[place.category]} ·{" "}
            {DIET_LABELS[place.diet]}
          </span>
        </span>
      </Link>
      <SaveButton kind="places" item={place} />
    </li>
  );
}

function SavedEventRow({ event }: { event: DirectoryEvent }) {
  const isPast = !event.monthly && new Date(event.date) < new Date();

  return (
    <li className={rowClassName}>
      <Link href={`/explore/events/${event.id}`} className={linkClassName}>
        <EventDateBadge event={event} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-green-500">
            {event.title}
          </span>
          <span className="block truncate text-xs text-green-200">
            {isPast ? "Já aconteceu" : formatEventDate(event)}
          </span>
          <span className="block truncate text-xs text-green-200">
            {event.location}
          </span>
        </span>
      </Link>
      <SaveButton kind="events" item={event} />
    </li>
  );
}
