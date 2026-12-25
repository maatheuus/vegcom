"use client";

import { cn } from "@/shared/lib/utils";
import { buttonVariants } from "@/shared/ui/Button/variants";
import { MapTrifoldIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useState } from "react";

const MAP_FEATURE_SEEN_KEY = "vegcom-map-feature-intro-seen";

export default function ExploreMapTab() {
  const [hasSeenFeature, setHasSeenFeature] = useState(false);

  useEffect(() => {
    setHasSeenFeature(localStorage.getItem(MAP_FEATURE_SEEN_KEY) === "true");
  }, []);

  return (
    <Link
      href="/explore"
      id="community-map-tab"
      onClick={() => localStorage.setItem(MAP_FEATURE_SEEN_KEY, "true")}
      className={cn(
        buttonVariants({ variant: "text" }),
        "group relative cursor-pointer p-0 before:absolute before:-inset-x-2 before:-inset-y-0.5 lg:hidden [&_svg]:size-fit",
      )}
      aria-label="Eventos e lugares veganos"
    >
      <span className="relative">
        <MapTrifoldIcon size={24} className="text-green-200" />
        {!hasSeenFeature && (
          <span
            className="absolute -top-0.5 -right-1.5 flex size-2"
            aria-hidden
          >
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-orange-400 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-orange-500 ring-2 ring-green-50" />
          </span>
        )}
      </span>
      <span className="font-lora hidden italic group-hover:text-green-500 md:inline md:text-green-600">
        Eventos e lugares
      </span>
      {!hasSeenFeature && <span className="sr-only">Novo recurso</span>}
    </Link>
  );
}
