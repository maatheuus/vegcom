"use client";

import BottomNav from "@/features/community/components/Menu/BottomNav";
import styles from "../../directory.module.css";
import type { Tab } from "../../types";
import { DesktopTopBar } from "./DesktopTopBar";
import { DirectoryTabs } from "./DirectoryTabs";
import { MobileHeader } from "./MobileHeader";

interface DirectoryLayoutProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  children: React.ReactNode;
  isMapView: boolean;
}

export function DirectoryLayout({
  activeTab,
  onTabChange,
  children,
  isMapView,
}: DirectoryLayoutProps) {
  // Responsivo por CSS (breakpoint md = 768px), não por JS: evita o flash de
  // hidratação em que o layout mobile piscava no desktop ao recarregar.
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-green-50 pb-[var(--bottom-nav-height)]">
      <div className="md:hidden">
        <MobileHeader activeTab={activeTab} onTabChange={onTabChange} />
      </div>
      {!isMapView && (
        <div className="hidden md:block">
          <DesktopTopBar activeTab={activeTab} onTabChange={onTabChange} />
        </div>
      )}
      {/* The dialog styles stay off the header, whose notifications popup is
          also a dialog. */}
      <main className={`${styles.atlas} relative flex-1 overflow-hidden`}>
        {isMapView && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1000] hidden justify-center p-6 md:flex">
            <DirectoryTabs
              variant="overlay"
              activeTab={activeTab}
              onTabChange={onTabChange}
            />
          </div>
        )}
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
