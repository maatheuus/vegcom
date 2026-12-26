import { Drawer } from "vaul";
import type { DirectoryEvent } from "../../types";
import { FullPageLink } from "../FullPageLink";
import { EventDetails } from "../DirectoryPage/MapResultsDetails";

// Event dates come as UTC midnight ("2026-08-11T00:00:00.000Z"), so they are
// read in UTC; in Brazil's time zone they would show the day before.
const FULL_DATE = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatEventDate(event: DirectoryEvent) {
  if (event.monthly) {
    return `Todo dia ${new Date(event.date).getUTCDate()} de cada mês`;
  }

  const formatted = FULL_DATE.format(new Date(event.date));
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

interface EventDetailsDialogProps {
  event: DirectoryEvent | null;
  isPast: boolean;
  onClose: () => void;
  onViewOnMap?: () => void;
}

/** Phones: the agenda's event details in a bottom sheet. */
export function EventDetailsDialog({
  event,
  isPast,
  onClose,
  onViewOnMap,
}: EventDetailsDialogProps) {
  return (
    <Drawer.Root
      open={Boolean(event)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-[2000] bg-black/25" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-[2000] flex max-h-[88dvh] flex-col rounded-t-[1.75rem] border border-b-0 border-green-200 bg-green-50 outline-none">
          <div
            className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-green-200/70"
            aria-hidden
          />
          <div className="flex items-baseline justify-between gap-3 px-5 pt-3 pb-2">
            <Drawer.Title className="font-maitree min-w-0 text-lg leading-snug font-bold break-words text-green-500">
              {event?.title}
            </Drawer.Title>
            {event && <FullPageLink kind="events" item={event} />}
          </div>
          <Drawer.Description className="sr-only">
            Detalhes do evento
          </Drawer.Description>
          <div className="overflow-y-auto px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            {event && (
              <EventDetails
                event={event}
                isPast={isPast}
                onViewOnMap={onViewOnMap}
              />
            )}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
