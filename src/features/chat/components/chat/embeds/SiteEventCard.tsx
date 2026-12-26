import type { SiteEvent } from "@/features/chat/api/types";
import Text from "@/shared/ui/Text";
import { CalendarBlankIcon, CaretRightIcon } from "@phosphor-icons/react";
import Link from "next/link";
import {
  formatSiteEventDate,
  getSiteEventDayAndMonth,
} from "../utils/siteEventDate";

/** An event from Explorar, suggested by Broto. */
const SiteEventCard = ({ event }: { event: SiteEvent }) => {
  const { day, month } = getSiteEventDayAndMonth(event);

  return (
    <Link
      href={`/explore/events/${event.id}`}
      className="flex w-full min-w-0 items-center gap-3 rounded-xl border border-green-200 bg-white/80 p-2 shadow-sm transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none"
    >
      <div
        aria-hidden
        className="font-maitree flex size-14 shrink-0 flex-col items-center justify-center rounded-sm bg-green-100 text-green-800 outline-1 -outline-offset-1 outline-black/10"
      >
        <span className="text-lg leading-none font-semibold">{day}</span>
        <span className="text-xs uppercase">{month}</span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Text
          as="span"
          type={Text.Type.BodyThree}
          className="font-lora line-clamp-2 font-semibold break-words text-green-800"
        >
          {event.title}
        </Text>
        <Text
          as="span"
          className="font-maitree line-clamp-1 text-sm break-words text-gray-600"
        >
          {event.location}
        </Text>
        <span className="font-maitree flex flex-wrap items-center gap-x-1.5 text-xs text-green-700">
          <CalendarBlankIcon size={16} className="shrink-0" />
          {formatSiteEventDate(event)}
        </span>
      </div>

      <CaretRightIcon size={16} className="mr-1 shrink-0 text-green-700" />
    </Link>
  );
};

export default SiteEventCard;
