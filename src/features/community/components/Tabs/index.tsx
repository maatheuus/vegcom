import Button from "@/shared/ui/Button";
import Row from "@/shared/ui/Layout/Helpers/Row";
import clsx from "clsx";
import Link from "next/link";
import { type ElementType, type JSX } from "react";
import type { CommunityPostType } from "../../types";
import ExploreMapTab from "./ExploreMapTab";

export interface Tab {
  key: CommunityPostType;
  label: string;
  icon: JSX.Element;
  component?: ElementType;
  showNotification?: boolean;
  notificationVariant?: "dot" | "color";
}

export interface ChatTab {
  key: string;
  label: string;
  icon: JSX.Element;
}

interface Props {
  className?: string;
  tabs: Tab[] | ChatTab[];
  selectedTab: CommunityPostType | string;
  setSelectedTab: (tab: CommunityPostType | string) => void;
  hasLink?: boolean;
  isChatLayout?: boolean;
  isTransitioning?: boolean;
}

export default function Tabs({
  className,
  selectedTab,
  setSelectedTab,
  tabs,
  hasLink = true,
  isChatLayout,
  isTransitioning = false,
  ...props
}: Props) {
  const handleTabClick = (tabKey: CommunityPostType | string) => {
    if (isTransitioning || tabKey === selectedTab) return;
    setSelectedTab(tabKey);
  };

  return (
    <Row
      className={clsx(
        "w-full items-center justify-between border-b border-b-black/10 px-4 py-2",
        !isChatLayout && "max-[375px]:px-2 md:px-0",
        className,
      )}
      {...props}
    >
      <Row
        className={clsx(
          "gap-x-3 min-[375px]:gap-x-4",
          !isChatLayout && "md:gap-x-5 lg:gap-x-7",
        )}
      >
        {tabs.map((tab) => (
          <Button
            key={tab.key}
            onClick={() => handleTabClick(tab.key)}
            variant="text"
            disabled={isTransitioning}
            className={clsx(
              "group relative cursor-pointer p-0 transition-all duration-200 after:absolute after:-bottom-2.5 after:left-0 after:h-0.5 after:rounded-full after:bg-green-200 after:transition-all after:duration-300 after:content-[''] [&_svg]:size-fit",
              !isChatLayout && "md:after:bg-green-500",
              isChatLayout &&
                "gap-x-1 rounded-full p-2 after:hidden [&_svg]:rounded-none hover:[&_svg]:text-green-500",
              isChatLayout &&
                selectedTab === tab.key &&
                "bg-green-50 [&_svg]:text-green-200",
              selectedTab === tab.key ? "after:w-full" : "after:w-0",
              isTransitioning && "pointer-events-none opacity-70",
            )}
          >
            <span
              className={clsx(
                "relative",
                (tab as Tab).showNotification &&
                  (tab as Tab).notificationVariant === "color" &&
                  "[&_svg]:text-red-400",
              )}
            >
              {tab.icon}
              {(tab as Tab).showNotification &&
                (tab as Tab).notificationVariant !== "color" && (
                  <span className="absolute top-1/2 -right-1.5 size-1.5 -translate-y-1/2 rounded-full bg-red-500 md:-right-1" />
                )}
            </span>
            <span
              className={clsx(
                "font-lora relative hidden italic group-hover:text-green-500 md:inline",
                !isChatLayout &&
                  (selectedTab === tab.key
                    ? "md:font-bold md:text-green-500"
                    : "md:text-green-600"),
                isChatLayout && "text-green-50",
                isChatLayout && selectedTab === tab.key && "text-green-500",
                (tab as Tab).showNotification &&
                  (tab as Tab).notificationVariant === "color" &&
                  "text-red-400 group-hover:text-red-500 md:text-red-400",
              )}
            >
              {tab.label}
            </span>
          </Button>
        ))}
        {!isChatLayout && <ExploreMapTab />}
      </Row>

      {hasLink && (
        <Link
          href="/recipes"
          className="font-lora shrink-0 text-sm font-semibold whitespace-nowrap text-green-200 italic underline transition-colors hover:text-green-500 min-[375px]:text-base lg:hidden"
        >
          Explorar receitas
        </Link>
      )}
    </Row>
  );
}
