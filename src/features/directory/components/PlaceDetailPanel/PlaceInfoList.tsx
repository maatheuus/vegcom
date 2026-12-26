import { InstagramLogoIcon } from "@phosphor-icons/react";
import clsx from "clsx";
import {
  Clock,
  DollarSign,
  ExternalLink,
  Globe,
  MapPin,
  Phone,
} from "lucide-react";
import { PRICE_RANGE_LABELS } from "../../constants";
import type { PlaceDetails } from "../../types";
import { getInstagramProfile } from "../../utils/instagram";
import { CopyButton } from "./CopyButton";
import { InfoRow } from "./InfoRow";

const ICON_CLASS = "h-4 w-4";

function CopyableValue({ value, label }: { value: string; label: string }) {
  return (
    <span className="inline-flex max-w-full items-start gap-1.5">
      <span>{value}</span>
      <CopyButton value={value} label={label} />
    </span>
  );
}

export function PlaceInfoList({
  details,
  variant = "card",
}: {
  details: PlaceDetails;
  variant?: "card" | "plain";
}) {
  const { address, schedule, phone, instagram, priceRange, website } = details;
  const instagramProfile = instagram ? getInstagramProfile(instagram) : null;

  return (
    <div
      className={clsx(
        "flex flex-col gap-3",
        variant === "card" && "rounded-2xl bg-green-100/70 px-4 py-3",
      )}
    >
      {address && (
        <InfoRow
          variant={variant}
          icon={<MapPin className={ICON_CLASS} aria-hidden />}
          label="Endereço"
          value={<CopyableValue value={address} label="endereço" />}
        />
      )}
      {schedule && (
        <InfoRow
          variant={variant}
          icon={<Clock className={ICON_CLASS} aria-hidden />}
          label="Horários"
          value={schedule}
        />
      )}
      {phone && (
        <InfoRow
          variant={variant}
          icon={<Phone className={ICON_CLASS} aria-hidden />}
          label="Telefone"
          value={<CopyableValue value={phone} label="telefone" />}
        />
      )}
      {instagramProfile && (
        <InfoRow
          variant={variant}
          icon={<InstagramLogoIcon className={ICON_CLASS} aria-hidden />}
          label="Instagram"
          value={
            <a
              href={instagramProfile.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-green-500 transition-colors hover:text-green-500"
            >
              {instagramProfile.label}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          }
        />
      )}
      {priceRange && (
        <InfoRow
          variant={variant}
          icon={<DollarSign className={ICON_CLASS} aria-hidden />}
          label="Faixa de preço"
          value={`${"$".repeat(priceRange)} · ${PRICE_RANGE_LABELS[priceRange]}`}
        />
      )}
      {website && (
        <InfoRow
          variant={variant}
          icon={<Globe className={ICON_CLASS} aria-hidden />}
          label="Site"
          value={website}
        />
      )}
    </div>
  );
}
