"use client";

import { useGetUser } from "@/features/auth/api/queries/getAuthApiClient";
import AvatarMenu from "@/features/community/components/Menu/AvatarMenu";
import NotificationPopup from "@/features/community/components/Menu/NotificationPopup";
import BrandLogo from "@/shared/icons/outlined/Logo";
import Link from "next/link";
import type { Tab } from "../../types";
import { DirectoryTabs } from "./DirectoryTabs";

interface MobileHeaderProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

/** Thin bar with the map/agenda switch, notifications and the account menu. */
export function MobileHeader({ activeTab, onTabChange }: MobileHeaderProps) {
  const { data: user } = useGetUser();

  return (
    // Above the map's panes and controls (z-index up to 1003).
    <header className="relative z-[1500] flex shrink-0 items-center justify-between gap-2 border-b border-green-200 bg-white px-4 py-1.5">
      <Link
        href="/"
        aria-label="VegCom, página inicial"
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-500"
      >
        <BrandLogo size={20} aria-hidden />
      </Link>
      <DirectoryTabs
        variant="header"
        activeTab={activeTab}
        onTabChange={onTabChange}
      />
      <div className="flex shrink-0 items-center gap-1">
        {user && (
          <NotificationPopup triggerClassName="h-10 w-10 items-center justify-center gap-0 p-0" />
        )}
        <AvatarMenu />
      </div>
    </header>
  );
}
