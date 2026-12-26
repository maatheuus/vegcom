"use client";

import clsx from "clsx";
import dynamic from "next/dynamic";
import Link from "next/link";
import styles from "../../directory.module.css";
import type { LocationMapProps } from "./LocationMapContent";

const LocationMapContent = dynamic(
  () =>
    import("./LocationMapContent").then((m) => ({
      default: m.LocationMapContent,
    })),
  { ssr: false },
);

export function LocationMap({
  exploreHref,
  ...props
}: LocationMapProps & { exploreHref: string }) {
  return (
    <div className="flex flex-col items-start gap-2">
      <div
        className={clsx(
          styles.atlas,
          "isolate h-64 w-full overflow-hidden rounded-2xl border border-green-100 bg-green-100 md:h-96",
        )}
      >
        <LocationMapContent {...props} />
      </div>
      <Link
        href={exploreHref}
        className="inline-flex min-h-10 items-center px-2 text-xs font-bold text-green-500 underline decoration-green-200 underline-offset-4 md:px-0"
      >
        Ver o que tem por perto
      </Link>
    </div>
  );
}
