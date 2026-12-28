"use client";

import { cn } from "@/shared/lib/utils";
import { PlusIcon } from "@phosphor-icons/react";
import { motion, MotionConfig } from "framer-motion";
import Link from "next/link";
import { menuConfig } from "./menuConfig";
import CreateMenu from "./CreateMenu";
import { useKeyboardOpenFlag } from "./useKeyboardOpenFlag";
import { useMainNav } from "./useMainNav";

/** Pages that have their own "add" button, or where creating gets in the way. */
const PATHS_WITHOUT_CREATE = [
  "/explore",
  "/chat",
  "/new-recipe",
  "/edit-recipe",
  "/account",
  "/payment",
];

/**
 * Phone navigation. It stays in the page at every width and slides out from
 * 768px up, so crossing the breakpoint animates both ways.
 */
export default function BottomNav() {
  const { pathname, activeHref, isExploreNew, handleLinkClick, loginDialog } =
    useMainNav();
  const canCreate = !PATHS_WITHOUT_CREATE.some((path) =>
    pathname.startsWith(path),
  );

  useKeyboardOpenFlag();

  return (
    <MotionConfig reducedMotion="user">
      <motion.nav
        layoutRoot
        id="bottom-nav"
        aria-label="Navegação principal"
        className="fixed inset-x-0 bottom-0 z-[98] bg-green-50 pb-[env(safe-area-inset-bottom)] shadow-[0_-1px_0_rgb(39_107_55/0.14),0_-8px_24px_rgb(27_78_48/0.06)] transition-[translate,visibility] duration-300 ease-out in-data-keyboard-open:invisible in-data-keyboard-open:translate-y-full motion-reduce:transition-none md:invisible md:translate-y-full"
      >
        {canCreate && (
          <CreateMenu side="top">
            <button
              type="button"
              id="bottom-nav-create"
              aria-label="Criar"
              className="group absolute right-4 bottom-full mb-4 flex size-14 cursor-pointer items-center justify-center rounded-full bg-green-200 text-green-50 shadow-[0_2px_4px_rgb(27_78_48/0.2),0_8px_20px_rgb(27_78_48/0.28)] transition-[scale,opacity] duration-150 active:scale-[0.96] in-data-keyboard-open:scale-75 in-data-keyboard-open:opacity-0 motion-reduce:transition-none md:scale-75 md:opacity-0"
            >
              <PlusIcon
                size={26}
                weight="bold"
                aria-hidden
                className="transition-[rotate] duration-200 ease-out group-data-[state=open]:rotate-45 motion-reduce:transition-none"
              />
            </button>
          </CreateMenu>
        )}

        <ul className="mx-auto grid h-16 max-w-lg grid-cols-5">
          {menuConfig.mainLinks.map((link) => {
            const isActive = link.href === activeHref;
            const Icon = link.icon;

            return (
              <li key={link.href} className="min-w-0">
                <Link
                  href={link.href}
                  id={`bottom-nav-${link.id}`}
                  aria-current={isActive ? "page" : undefined}
                  onClickCapture={(event) => handleLinkClick(event, link)}
                  className="flex h-full flex-col items-center justify-center gap-0.5 text-green-500 transition-[scale] duration-150 select-none active:scale-[0.96]"
                >
                  <span className="relative flex h-7 w-12 items-center justify-center">
                    {isActive && (
                      <motion.span
                        layoutId="bottom-nav-active"
                        className="absolute inset-0 rounded-full bg-green-200/15"
                        transition={{
                          type: "spring",
                          duration: 0.35,
                          bounce: 0,
                        }}
                      />
                    )}
                    <Icon
                      size={23}
                      weight={isActive ? "fill" : "regular"}
                      aria-hidden
                      className="relative size-[1.4375rem]"
                    />
                    {link.id === "explore" && isExploreNew && !isActive && (
                      <span
                        className="absolute top-0.5 right-2 size-2 rounded-full bg-red-500 ring-2 ring-green-50"
                        aria-hidden
                      />
                    )}
                  </span>
                  <span
                    className={cn(
                      "font-maitree text-[0.6875rem] leading-4 whitespace-nowrap max-[22rem]:text-[0.625rem]",
                      isActive && "font-semibold",
                    )}
                  >
                    {link.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </motion.nav>
      {loginDialog}
    </MotionConfig>
  );
}
