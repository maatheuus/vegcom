"use client";

import { useGetUser } from "@/features/auth/api/queries/getAuthApiClient";
import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import BottomNav from "./BottomNav";
import DesktopMenu from "./DesktopMenu";
import { menuConfig } from "./menuConfig";

function Menu() {
  const { data: user } = useGetUser();
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setHasScrolled(window.scrollY > 10);

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <div className="body__container-lg sticky top-4 z-[99] mx-auto mb-16 h-auto w-full md:mb-18">
        <nav
          id="main-nav"
          aria-label="Principal"
          className={clsx(
            "absolute top-0 right-0 left-0 h-[3.625rem] w-full rounded-2xl bg-green-50/90 backdrop-blur-sm",
            hasScrolled && "shadow-xl",
          )}
        >
          <div className="flex h-full items-center justify-between gap-x-2 px-2 lg:gap-x-4 lg:px-3">
            <Link href={menuConfig.brand.href} className="shrink-0">
              <Image
                src={menuConfig.brand.logo}
                alt="VegCom Logo"
                width={156}
                height={56}
                className="-mr-6 -ml-7 h-10 w-[168px] max-w-none object-cover object-[50%_40%]"
              />
            </Link>
            <DesktopMenu
              isLoggedIn={Boolean(user)}
              isPremium={Boolean(user?.subscription)}
            />
          </div>
        </nav>
      </div>
      {/* Outside the bar above: its backdrop-filter would trap fixed children. */}
      <BottomNav />
    </>
  );
}

export default Menu;
