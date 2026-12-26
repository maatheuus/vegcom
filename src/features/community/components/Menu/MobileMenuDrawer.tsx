"use client";
import LoginLink from "@/features/auth/components/Login/LoginLink";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { SignOutIcon, UserCircleIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { menuConfig } from "./menuConfig";
import { cls } from "./shared";

// Same spring the nav used, now on the drawer itself so the items stay
// clipped while it opens instead of spilling past the nav's background.
const OPEN_SPRING = {
  type: "spring",
  stiffness: 300,
  damping: 30,
  mass: 0.8,
} as const;

const itemMotion = (index: number) => ({
  initial: { x: -10, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  transition: { delay: 0.05 + index * 0.03 },
});

type DrawerProps = {
  isLoggedIn: boolean;
  isMenuOpen: boolean;
  onLinkClick: () => void;
};

export function MobileMenuDrawer({
  isLoggedIn,
  isMenuOpen,
  onLinkClick,
}: DrawerProps) {
  const { centerLinks } = menuConfig;
  const { handleLogout } = useLogout();

  return (
    <AnimatePresence>
      {isMenuOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={OPEN_SPRING}
          className="w-full overflow-hidden lg:hidden"
        >
          <div className="flex flex-col gap-y-2 px-2 pt-6 pb-4">
            {centerLinks.map((link, i) => (
              <motion.div key={link.href} {...itemMotion(i)}>
                <Link
                  id={`mobile-nav-link-${link.href.replace("/", "").replace("-", "") || "community"}`}
                  href={link.href}
                  onClick={onLinkClick}
                  className={cls.mobileLink}
                >
                  <link.icon size={22} className="text-green-600" />
                  <span className={cls.mobileLabel}>{link.label}</span>
                </Link>
              </motion.div>
            ))}

            <div className="my-2 h-px w-full bg-green-200 opacity-50" />

            <motion.div {...itemMotion(centerLinks.length)}>
              {isLoggedIn ? (
                <Link
                  href="/account"
                  onClick={onLinkClick}
                  className={cls.mobileLink}
                >
                  <UserCircleIcon size={22} className="text-green-600" />
                  <span className={cls.mobileLabel}>Minha Conta</span>
                </Link>
              ) : (
                <LoginLink onClick={onLinkClick} className={cls.mobileLink}>
                  <UserCircleIcon size={22} className="text-green-600" />
                  <span className={cls.mobileLabel}>Entrar</span>
                </LoginLink>
              )}
            </motion.div>

            {isLoggedIn && (
              <motion.div {...itemMotion(centerLinks.length + 1)}>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`${cls.mobileLink} w-full`}
                >
                  <SignOutIcon size={22} className="text-green-600" />
                  <span className={cls.mobileLabel}>Sair</span>
                </button>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
