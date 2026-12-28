"use client";

import LoginLink from "@/features/auth/components/Login/LoginLink";
import { cn } from "@/shared/lib/utils";
import { PlusIcon } from "@phosphor-icons/react";
import Link from "next/link";
import AvatarMenu from "./AvatarMenu";
import CreateMenu from "./CreateMenu";
import NotificationPopup from "./NotificationPopup";
import { menuConfig } from "./menuConfig";
import { useMainNav } from "./useMainNav";

/**
 * Below `md` the bottom bar takes over. The links leave the flow but stay
 * anchored to the same right edge, so they fade in place instead of jumping.
 */
const hiddenOnPhone =
  "transition-[opacity,translate,visibility] duration-300 ease-out motion-reduce:transition-none max-md:pointer-events-none max-md:invisible max-md:absolute max-md:right-full max-md:mr-2 max-md:-translate-y-1 max-md:opacity-0 max-md:duration-150";

const underline =
  "after:absolute after:bottom-0 after:h-0.5 after:scale-x-0 after:rounded-md after:bg-green-200 after:transition-[scale] after:duration-300 hover:after:scale-x-100 motion-reduce:after:transition-none";

type DesktopMenuProps = {
  isLoggedIn: boolean;
  isPremium: boolean;
};

export default function DesktopMenu({
  isLoggedIn,
  isPremium,
}: DesktopMenuProps) {
  const { activeHref, isExploreNew, handleLinkClick, loginDialog } =
    useMainNav();
  const { upgradeLink } = menuConfig;

  return (
    <div className="relative flex shrink-0 items-center gap-x-2">
      <div
        className={cn(
          "flex items-center gap-x-3 lg:mr-2 xl:gap-x-4",
          hiddenOnPhone,
        )}
      >
        <ul className="flex items-center gap-x-3 xl:gap-x-4">
          {menuConfig.desktopLinks.map((link) => {
            const isActive = link.href === activeHref;
            return (
              <li key={link.id} className={link.className}>
                <Link
                  id={`nav-link-${link.id}`}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  onClickCapture={(event) => handleLinkClick(event, link)}
                  className={cn(
                    "font-lora relative flex items-center gap-x-1 py-1 text-sm font-medium text-nowrap italic after:inset-x-0 xl:text-base",
                    underline,
                    isActive
                      ? "text-green-500 after:scale-x-100"
                      : "text-green-200",
                  )}
                >
                  <span className="relative">
                    <link.icon size={18} />
                    {link.id === "explore" && isExploreNew && !isActive && (
                      <span
                        className="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-red-500 ring-2 ring-green-50"
                        aria-hidden
                      />
                    )}
                  </span>
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <CreateMenu side="bottom">
          <button
            id="nav-create"
            type="button"
            aria-label="Criar"
            className="relative flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-green-200 text-green-50 transition-[scale,background-color] duration-150 after:absolute after:-inset-0.5 hover:bg-green-500 active:scale-[0.96]"
          >
            <PlusIcon size={18} weight="bold" aria-hidden />
          </button>
        </CreateMenu>
      </div>

      {isLoggedIn ? (
        <>
          <Link
            href={upgradeLink.href}
            aria-label={isPremium ? "Assinatura" : undefined}
            className="font-lora hidden items-center gap-x-1 rounded-lg bg-green-200 p-1.5 text-base font-medium text-nowrap text-green-50 italic transition-colors duration-300 hover:bg-green-100 hover:text-green-200 lg:flex"
          >
            <upgradeLink.icon size={18} />
            {!isPremium && upgradeLink.label}
          </Link>
          <div className="lg:order-last">
            <NotificationPopup triggerClassName="size-9 items-center justify-center gap-0 p-0 after:absolute after:-inset-0.5" />
          </div>
        </>
      ) : (
        <>
          <LoginLink
            className={cn(
              "font-lora relative flex h-10 items-center px-1.5 text-sm font-medium text-green-500 italic after:inset-x-1.5 after:bottom-1.5 lg:px-3 lg:after:inset-x-3",
              underline,
            )}
          >
            Entrar
          </LoginLink>
          <Link
            href="/signup"
            className="font-lora hidden items-center rounded-xl bg-green-500 px-4 py-1.5 text-sm font-medium text-green-50 italic transition-colors duration-300 hover:bg-green-200 lg:flex"
          >
            Cadastrar
          </Link>
        </>
      )}

      <AvatarMenu />
      {loginDialog}
    </div>
  );
}
