import type { SiteRecipe } from "@/features/chat/api/types";
import {
  formatDifficultyLabel,
  formatTimeLabel,
} from "@/features/recipe-details/ContentRecipe/utils";
import Text from "@/shared/ui/Text";
import { CaretRightIcon, ChefHatIcon, ClockIcon } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";

/** A recipe that already exists on VegCom, suggested by Broto. */
const SiteRecipeCard = ({ recipe }: { recipe: SiteRecipe }) => (
  <Link
    href={`/recipes/${recipe.slug}`}
    className="flex w-full min-w-0 items-center gap-3 rounded-xl border border-green-200 bg-white/80 p-2 shadow-sm transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none"
  >
    <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-green-100 text-green-500 outline-1 -outline-offset-1 outline-black/10">
      {recipe.image ? (
        <Image
          src={recipe.image}
          alt=""
          width={160}
          height={160}
          className="size-full object-cover"
        />
      ) : (
        <ChefHatIcon size={24} />
      )}
    </div>

    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <Text
        as="span"
        type={Text.Type.BodyThree}
        className="font-lora line-clamp-2 font-semibold break-words text-green-800"
      >
        {recipe.title}
      </Text>
      <Text
        as="span"
        className="font-maitree line-clamp-1 text-sm break-words text-gray-600"
      >
        {recipe.description}
      </Text>
      <span className="font-maitree flex flex-wrap items-center gap-x-1.5 text-xs text-green-700">
        <ClockIcon size={16} className="shrink-0" />
        {[
          formatTimeLabel(recipe.cookTime),
          formatDifficultyLabel(recipe.difficulty),
        ]
          .filter(Boolean)
          .join(" · ")}
      </span>
    </div>

    <CaretRightIcon size={16} className="mr-1 shrink-0 text-green-700" />
  </Link>
);

export default SiteRecipeCard;
