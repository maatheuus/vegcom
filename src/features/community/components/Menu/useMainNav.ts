"use client";

import { getAccessToken } from "@/shared/api/axios/axiosInstance";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { MAP_FEATURE_SEEN_KEY, menuConfig, type NavLink } from "./menuConfig";
import { useQuickLogin } from "./useQuickLogin";

const isUnder = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(`${base}/`);

const matchesLink = ({ href, activePaths = [] }: NavLink, pathname: string) =>
  [href, ...activePaths].some((base) => isUnder(pathname, base));

const allLinks = [...menuConfig.mainLinks, ...menuConfig.desktopLinks];

/** Behaviour shared by the top menu and the phone bottom bar. */
export function useMainNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { requireLogin, loginDialog } = useQuickLogin();
  const [tapped, setTapped] = useState<{ href: string; from: string }>();
  const [isExploreNew, setIsExploreNew] = useState(false);

  useEffect(() => {
    if (isUnder(pathname, "/explore")) {
      localStorage.setItem(MAP_FEATURE_SEEN_KEY, "true");
    }
    setIsExploreNew(localStorage.getItem(MAP_FEATURE_SEEN_KEY) !== "true");
  }, [pathname]);

  // A tapped link lights up at once, without waiting for the next page.
  const activeHref =
    tapped?.from === pathname
      ? tapped.href
      : allLinks.find((link) => matchesLink(link, pathname))?.href;

  // Use as onClickCapture: the top loading bar listens on the link itself, so a
  // click has to be cancelled before it gets there or the bar starts anyway.
  const handleLinkClick = (event: MouseEvent, link: NavLink) => {
    const opensElsewhere =
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (opensElsewhere) return;

    if (link.loginTitle && !getAccessToken()) {
      event.preventDefault();
      requireLogin(link.loginTitle, () => router.push(link.href));
      return;
    }

    setTapped({ href: link.href, from: pathname });
  };

  return { pathname, activeHref, isExploreNew, handleLinkClick, loginDialog };
}
