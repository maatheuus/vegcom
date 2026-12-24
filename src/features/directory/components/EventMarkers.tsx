"use client";

import { CalendarPlus, MapPin, Share2 } from "lucide-react";
import { memo } from "react";
import { Marker, Popup } from "react-leaflet";
import { addToCalendar, shareEvent } from "../hooks/eventActions";
import type { DirectoryEvent } from "../types";
import { EventOwnerNotice } from "./EventOwnerNotice";
import { FullPageLink } from "./FullPageLink";
import { SaveButton } from "./SaveButton";
import { createEventMarkerIcon } from "./markerIcons";

interface EventMarkersProps {
  events: DirectoryEvent[];
  /** When set, a tap calls this instead of opening the popup. */
  onEventSelect?: (event: DirectoryEvent) => void;
}

function EventMarkersComponent({ events, onEventSelect }: EventMarkersProps) {
  return (
    <>
      {events.map((event) => {
        if (event.lat === undefined || event.lng === undefined) return null;

        const isDraft =
          event.status === "pending" || event.status === "rejected";

        return (
          <Marker
            key={`event-${event.id}`}
            position={[event.lat, event.lng]}
            icon={createEventMarkerIcon(event.status)}
            eventHandlers={
              onEventSelect ? { click: () => onEventSelect(event) } : undefined
            }
          >
            {!onEventSelect && (
              <Popup
                className="event-popup"
                minWidth={280}
                maxWidth={400}
                // Keeps the popup below the filters floating at the top.
                autoPanPaddingTopLeft={[16, 128]}
                closeOnClick={isDraft ? false : undefined}
              >
                <div className="min-w-0 text-green-500">
                  <p className="text-xs font-bold tracking-[0.14em] text-green-200 uppercase">
                    {event.monthly
                      ? `Todo dia ${new Date(event.date).getUTCDate()} de cada mês`
                      : new Date(event.date).toLocaleDateString("pt-BR", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          timeZone: "UTC",
                        })}
                  </p>
                  <h3 className="font-maitree mt-2 line-clamp-2 text-lg leading-tight font-bold text-balance break-words text-green-500">
                    {event.title}
                  </h3>
                  <p className="mt-2! mb-0! flex items-start gap-2 text-sm leading-snug font-medium text-green-500">
                    <MapPin className="mt-0.5 size-4 shrink-0" />
                    <span className="line-clamp-2">{event.location}</span>
                  </p>
                  <div className="mt-1 pl-6">
                    <FullPageLink kind="events" item={event} />
                  </div>
                  <div className="mt-3 border-t border-green-100 pt-3">
                    {isDraft ? (
                      <EventOwnerNotice event={event} />
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => addToCalendar(event)}
                          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-green-500 px-3.5 text-sm font-semibold whitespace-nowrap text-white transition-[background-color,scale] duration-150 hover:bg-green-200 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.96]"
                        >
                          <CalendarPlus className="size-4 shrink-0" />
                          Adicionar na agenda
                        </button>
                        <SaveButton kind="events" item={event} />
                        <button
                          type="button"
                          onClick={() => shareEvent(event)}
                          aria-label="Compartilhar evento"
                          title="Compartilhar evento"
                          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-green-200 bg-white text-green-500 transition-[background-color,border-color,scale] duration-150 hover:border-green-500 hover:bg-green-100 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.96]"
                        >
                          <Share2 className="size-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </Popup>
            )}
          </Marker>
        );
      })}
    </>
  );
}

export const EventMarkers = memo(EventMarkersComponent);
