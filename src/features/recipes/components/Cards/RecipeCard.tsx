import type { Recipe } from "@/entities/recipe/types";
import { useGetUser } from "@/features/auth/api/queries/getAuthApiClient";
import {
  formatCategoryLabel,
  formatDifficultyLabel,
  formatTimeLabel,
} from "@/features/recipe-details/ContentRecipe/utils";
import { BrotoCustomIcon } from "@icons";
import Button from "@/shared/ui/Button";
import ImageCarouselModal, {
  type CarouselImage,
} from "@/shared/ui/ImageCarouselModal";
import Col from "@/shared/ui/Layout/Helpers/Col";
import Text from "@/shared/ui/Text";
import {
  ChefHatIcon,
  ClockIcon,
  EyeIcon,
  HeartIcon,
  ImagesIcon,
} from "@phosphor-icons/react/ssr";
import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { favoriteRecipe } from "../../api/queries/getRecipesApiServer";
import { Divider } from "@/features/community/components/Sidebar/SubComponents";

interface Props {
  recipe: Recipe;
  className?: string;
}

export default function RecipeCard({ recipe, className }: Props) {
  const { data: currentUser } = useGetUser();
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [isSaved, setIsSaved] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const userHasSaved =
      recipe?.likes?.some((like) => like.userId === currentUser?.id) ?? false;
    setIsSaved(userHasSaved);
  }, [currentUser?.id, recipe?.likes]);

  const isUserRecipe = isMounted && recipe?.userId === currentUser?.id;

  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!recipe?.id || isPending) return;

    const previousState = isSaved;
    setIsSaved(!previousState);

    try {
      startTransition(async () => {
        const data = await favoriteRecipe(recipe?.id);
        if (data && Boolean(data.saved)) {
          setIsSaved(data.saved);
        }
      });
    } catch (error) {
      console.error("Error favoriting recipe:", error);
      setIsSaved(previousState);
    }
  };

  return (
    <>
      <Col className={`relative size-full max-w-full ${className || ""}`}>
        <Col
          className={clsx(
            "group relative size-full max-w-full overflow-hidden rounded-xl border border-green-200/50 bg-green-50 transition-all hover:-translate-y-0.5 hover:border-green-200",
          )}
        >
          <div className="relative aspect-square max-h-[220px] overflow-hidden">
            <Link href={`/recipes/${recipe?.slug}`} className="block size-full">
              <span className="sr-only">link for {recipe?.title}</span>
              <Image
                src={recipe?.images?.[0]}
                alt={recipe?.title}
                width={500}
                height={500}
                loading="lazy"
                className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </Link>

            {recipe?.images && recipe?.images.length > 1 && (
              <button
                className="absolute bottom-2 left-2 z-50 flex items-center gap-1 rounded-full bg-green-500/80 px-2 py-1 text-xs text-green-50 backdrop-blur-sm transition-colors hover:bg-green-500"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedImageIndex(0);
                  setIsGalleryOpen(true);
                }}
                aria-label="Ver todas as imagens"
              >
                <ImagesIcon size={14} />
                {recipe?.images.length}
              </button>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            <div className="absolute top-0 right-0 flex w-full items-center justify-between p-2">
              <div className="z-10 flex items-center gap-1.5">
                <div className="flex h-6 items-center justify-center rounded-full bg-white/90 px-3 backdrop-blur-md">
                  {Boolean(recipe.category) && (
                    <Text
                      as="span"
                      type={Text.Type.BodyFive}
                      weight={Text.Weight.Normal}
                      className="font-lora rounded-full text-green-500 italic"
                    >
                      {formatCategoryLabel(recipe.category)}
                    </Text>
                  )}
                </div>
                {recipe.aiBadge && (
                  <span
                    title="Criada com o Broto"
                    className="flex size-6 items-center justify-center rounded-full bg-white/90 text-green-500 backdrop-blur-md"
                  >
                    <BrotoCustomIcon size={16} />
                    <span className="sr-only">Criada com o Broto</span>
                  </span>
                )}
              </div>

              {isUserRecipe ? (
                <div className="z-10 flex h-6 items-center justify-center rounded-full bg-white/90 px-3 backdrop-blur-md">
                  <Text
                    as="span"
                    type={Text.Type.BodyFive}
                    weight={Text.Weight.SemiBold}
                    className="font-lora rounded-full text-green-500 italic"
                  >
                    Sua receita
                  </Text>
                </div>
              ) : (
                <Button.Icon
                  aria-label={
                    isSaved ? "Desfavoritar receita" : "Favoritar receita"
                  }
                  className="flex items-center justify-center rounded-full bg-green-50 p-2 transition-colors hover:bg-green-50/80"
                  onClick={handleFavorite}
                  icon={
                    !isMounted ? (
                      <HeartIcon
                        weight="regular"
                        className="size-6 text-green-500"
                      />
                    ) : isSaved ? (
                      <HeartIcon
                        weight="fill"
                        className="size-6 text-green-500"
                      />
                    ) : (
                      <HeartIcon
                        weight="regular"
                        className="size-6 text-green-500"
                      />
                    )
                  }
                />
              )}
            </div>
          </div>

          <Link
            href={`/recipes/${recipe?.slug}`}
            className="flex h-full flex-[1] flex-col gap-3 p-4"
          >
            <div className="space-y-1.5">
              {Boolean(recipe.title) && (
                <Text
                  as="h3"
                  weight={Text.Weight.SemiBold}
                  className="font-lora line-clamp-1 truncate text-lg font-semibold text-green-500"
                >
                  {recipe?.title}
                </Text>
              )}
              {Boolean(recipe.description) && (
                <p className="font-maitree text-black-100 line-clamp-2 text-sm leading-relaxed">
                  {recipe?.description}
                </p>
              )}
            </div>

            <div className="mt-auto border-t border-green-100/80 pt-3">
              <div className="font-maitree flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-green-600">
                {Boolean(recipe.cookTime) && (
                  <span
                    className="inline-flex items-center gap-1"
                    aria-label={`Tempo: ${recipe?.cookTime}`}
                  >
                    <ClockIcon size={13} aria-hidden="true" />
                    {formatTimeLabel(recipe?.cookTime)}
                  </span>
                )}
                <span className="text-xs text-green-500 opacity-50">•</span>

                {Boolean(recipe.difficulty) && (
                  <span
                    className="inline-flex items-center gap-1"
                    aria-label={`Dificuldade: ${recipe?.difficulty}`}
                  >
                    <ChefHatIcon size={13} aria-hidden="true" />
                    {formatDifficultyLabel(recipe?.difficulty)}
                  </span>
                )}
                {Boolean(recipe.views) && (
                  <>
                    <span className="text-xs text-green-500 opacity-50">•</span>

                    <span
                      className="inline-flex items-center gap-1"
                      aria-label={`Visualizações: ${recipe?.views}`}
                    >
                      <EyeIcon size={13} aria-hidden="true" />
                      {recipe?.views}
                    </span>
                  </>
                )}
              </div>
            </div>
          </Link>
        </Col>
      </Col>

      {Boolean(recipe.images) && recipe.images.length > 0 && (
        <ImageCarouselModal
          isOpen={isGalleryOpen}
          onClose={setIsGalleryOpen}
          images={recipe.images.map(
            (img): CarouselImage => ({
              src: img,
              alt: recipe.title,
            }),
          )}
          initialIndex={selectedImageIndex}
          showCounter
        />
      )}
    </>
  );
}

RecipeCard.displayName = "RecipesRecipeCard";
