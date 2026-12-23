"use client";

import { useGetUser } from "@/features/auth/api/queries/getAuthApiClient";
import { MobileMenuTrigger } from "@/features/community/components/Menu/MobileMenu";
import { MobileMenuDrawer } from "@/features/community/components/Menu/MobileMenuDrawer";
import BrandLogo from "@/shared/icons/outlined/Logo";
import clsx from "clsx";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/** Thin bar with the site menu, so the map keeps most of the screen. */
export function MobileHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const { data: user } = useGetUser();

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleClickOutside = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleClickOutside);
    return () =>
      document.removeEventListener("pointerdown", handleClickOutside);
  }, [isMenuOpen]);

  return (
    // Above the map's panes and controls (z-index up to 1003).
    <header
      ref={headerRef}
      className="relative z-[1500] flex shrink-0 items-center justify-between border-b border-green-200 bg-white px-6 py-1.5"
    >
      <Link href="/" className="flex items-center gap-2 text-green-500">
        <span className="flex size-8 items-center justify-center rounded-full bg-green-100">
          <BrandLogo size={20} aria-hidden />
        </span>
        <span className="font-lora text-base font-bold italic">VegCom</span>
      </Link>
      <MobileMenuTrigger
        isLoggedIn={Boolean(user)}
        isPremium={Boolean(user?.subscription)}
        isMenuOpen={isMenuOpen}
        toggleMenu={() => setIsMenuOpen((current) => !current)}
      />
      <div
        className={clsx(
          "absolute inset-x-0 top-full rounded-b-2xl bg-green-50",
          isMenuOpen && "shadow-xl",
        )}
      >
        <MobileMenuDrawer
          isLoggedIn={Boolean(user)}
          isMenuOpen={isMenuOpen}
          onLinkClick={() => setIsMenuOpen(false)}
        />
      </div>
    </header>
  );
}
