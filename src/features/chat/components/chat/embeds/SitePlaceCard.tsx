import type { SitePlace } from "@/features/chat/api/types";
import {
  CATEGORY_SINGULAR_LABELS,
  DIET_LABELS,
} from "@/features/directory/constants";
import Text from "@/shared/ui/Text";
import { CaretRightIcon, LeafIcon, MapPinIcon } from "@phosphor-icons/react";
import Link from "next/link";

/** A place from Explorar, suggested by Broto. */
const SitePlaceCard = ({ place }: { place: SitePlace }) => (
  <Link
    href={`/explore/places/${place.id}`}
    className="flex w-full min-w-0 items-center gap-3 rounded-xl border border-green-200 bg-white/80 p-2 shadow-sm transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none"
  >
    <div className="flex size-14 shrink-0 items-center justify-center rounded-sm bg-green-100 text-green-500 outline-1 -outline-offset-1 outline-black/10">
      <MapPinIcon size={24} />
    </div>

    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <Text
        as="span"
        type={Text.Type.BodyThree}
        className="font-lora line-clamp-2 font-semibold break-words text-green-800"
      >
        {place.name}
      </Text>
      <Text
        as="span"
        className="font-maitree line-clamp-1 text-sm break-words text-gray-600"
      >
        {place.address}
      </Text>
      <span className="font-maitree flex flex-wrap items-center gap-x-1.5 text-xs text-green-700">
        <LeafIcon size={16} className="shrink-0" />
        {CATEGORY_SINGULAR_LABELS[place.category]} · {DIET_LABELS[place.diet]}
      </span>
    </div>

    <CaretRightIcon size={16} className="mr-1 shrink-0 text-green-700" />
  </Link>
);

export default SitePlaceCard;
