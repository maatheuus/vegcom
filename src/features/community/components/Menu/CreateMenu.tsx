"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/DropdownMenu";
import {
  CalendarPlusIcon,
  ChefHatIcon,
  MapPinPlusIcon,
  NotePencilIcon,
} from "@phosphor-icons/react";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps, ReactNode } from "react";
import { OPEN_COMPOSER_EVENT } from "../Post/Composer/openComposer";
import { useQuickLogin } from "./useQuickLogin";

type Props = Pick<ComponentProps<typeof DropdownMenuContent>, "side"> & {
  children: ReactNode;
};

/** The "+" menu. Its child is the button that opens it. */
export default function CreateMenu({ side, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const { requireLogin, loginDialog } = useQuickLogin();

  const openComposer = () => {
    if (pathname === "/") window.dispatchEvent(new Event(OPEN_COMPOSER_EVENT));
    else router.push("/?compose=1");
  };

  const options = [
    { label: "Post", icon: NotePencilIcon, onSelect: openComposer },
    {
      label: "Receita",
      icon: ChefHatIcon,
      onSelect: () =>
        requireLogin("Entre para criar sua receita", () =>
          router.push("/new-recipe"),
        ),
    },
    {
      label: "Local",
      icon: MapPinPlusIcon,
      onSelect: () => router.push("/explore?tab=map&add=place"),
    },
    {
      label: "Evento",
      icon: CalendarPlusIcon,
      onSelect: () => router.push("/explore?tab=map&add=event"),
    },
  ];

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
        <DropdownMenuContent
          side={side}
          align="end"
          sideOffset={8}
          className="z-[100] min-w-36 rounded-xl border-0 p-1 shadow-xl"
        >
          {options.map(({ label, icon: Icon, onSelect }) => (
            <DropdownMenuItem
              key={label}
              onSelect={onSelect}
              className="group font-lora min-h-10 gap-2 rounded-lg px-2.5 text-sm text-green-500 md:min-h-9"
            >
              <Icon
                size={18}
                className="text-green-200 group-focus:text-green-50"
                aria-hidden
              />
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {loginDialog}
    </>
  );
}
