"use client";

import RecipeActions from "@/features/account/components/(recipes)/RecipeActions";
import { SavedPostsList } from "@/features/community/components/Post/List/SavedPostsList";
import { SavedDirectoryList } from "@/features/directory/components/SavedDirectoryList";
import { cn } from "@/shared/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";

const TABS = [
  { key: "recipes", label: "Receitas" },
  { key: "places", label: "Lugares" },
  { key: "events", label: "Eventos" },
  { key: "posts", label: "Posts" },
] as const;

export default function FavoritesTabs() {
  const router = useRouter();
  const tabParam = useSearchParams().get("tab");
  const activeTab = TABS.find(({ key }) => key === tabParam)?.key ?? "recipes";

  return (
    <div className="flex flex-col gap-6">
      <div
        role="tablist"
        aria-label="Tipos de favoritos"
        className="flex w-full gap-1 rounded-full bg-green-100 p-1 md:w-fit"
      >
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={activeTab === key}
            onClick={() => router.replace(`?tab=${key}`, { scroll: false })}
            className={cn(
              "min-h-10 flex-1 cursor-pointer rounded-full px-2 text-sm font-bold transition-[background-color,color] duration-150 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none max-[359px]:px-1 max-[359px]:text-xs sm:px-5",
              activeTab === key
                ? "bg-green-500 text-white shadow-sm"
                : "text-green-200 hover:text-green-500",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === "recipes" ? (
        <RecipeActions isFavorites />
      ) : activeTab === "posts" ? (
        <SavedPostsList />
      ) : (
        <SavedDirectoryList kind={activeTab} />
      )}
    </div>
  );
}
