"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps } from "react";

const loginHref = (next: string) => `/login?next=${encodeURIComponent(next)}`;

/** Link to the login page that brings the person back to the current screen. */
export default function LoginLink(
  props: Omit<ComponentProps<typeof Link>, "href">,
) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <Link
      {...props}
      href={loginHref(pathname)}
      // The query (open tab, selected event) is only read on click, so pages
      // that hold this link can still be rendered statically.
      onNavigate={(event) => {
        event.preventDefault();
        router.push(loginHref(pathname + window.location.search));
      }}
    />
  );
}
