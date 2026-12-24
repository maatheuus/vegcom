import type { RecipeFeedback as RecipeFeedbackData } from "@/features/chat/api/types";
import { toast } from "@/shared/hooks/use-toast";
import Text from "@/shared/ui/Text";
import {
  ArrowRightIcon,
  CaretDownIcon,
  CheckIcon,
  ClockIcon,
  CookingPotIcon,
  CopyIcon,
  LeafIcon,
  LightbulbIcon,
  PaperPlaneTiltIcon,
  SnowflakeIcon,
  UsersIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { recipeToPlainText } from "../utils/plainText";
import PublishRecipeModal from "./PublishRecipeModal";
import RecipeFeedback from "./RecipeFeedback";

interface Ingredient {
  name: string;
  notes?: string;
  quantity?: string;
}

export interface GeneratedRecipe {
  title: string;
  description: string;
  servings: number;
  cookTimeMinutes: number;
  prepTimeMinutes: number;
  diet: string;
  /** Missing on recipes generated before the publish feature. */
  category?: string;
  difficulty?: string;
  ingredients: Ingredient[];
  steps: string[];
  tips?: string[];
  storage?: string;
  /** Set once the recipe was saved as a draft from the chat. */
  publishedRecipeSlug?: string;
}

interface RecipeEmbedProps {
  recipe: GeneratedRecipe;
  messageId?: number;
  recipeIndex?: number;
  feedback?: RecipeFeedbackData;
  /** Only the latest reply asks for a rating; older ones just show theirs. */
  canRate?: boolean;
}

export default function RecipeEmbed({
  recipe,
  messageId,
  recipeIndex,
  feedback,
  canRate = false,
}: RecipeEmbedProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [areStepsOpen, setAreStepsOpen] = useState(false);
  const [isPublishOpen, setIsPublishOpen] = useState(false);
  const [publishedSlug, setPublishedSlug] = useState(
    recipe.publishedRecipeSlug,
  );

  const handleCopyRecipe = async () => {
    try {
      await navigator.clipboard.writeText(recipeToPlainText(recipe));
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
      toast({
        title: "Receita copiada!",
        description: `"${recipe.title}" está na sua área de transferência.`,
        variant: "success",
      });
    } catch {
      toast({
        title: "Não foi possível copiar",
        description: "Seu navegador bloqueou o acesso à área de transferência.",
        variant: "destructive",
      });
    }
  };

  const totalTime =
    (recipe.prepTimeMinutes || 0) + (recipe.cookTimeMinutes || 0);

  return (
    <div className="flex w-full flex-col gap-4 rounded-xl border border-green-200 bg-white/80 p-3 shadow-sm md:p-5">
      {/* Header */}
      <div className="flex flex-col gap-2 border-b border-green-100 pb-4">
        <div className="flex items-start justify-between gap-4 max-md:flex-col max-md:gap-2">
          <Text
            type={Text.Type.BodyThree}
            className="font-lora font-semibold text-green-800"
          >
            {recipe.title}
          </Text>
          <div className="flex items-center gap-2 max-md:w-full max-md:justify-between">
            {recipe.diet && (
              <span className="flex shrink-0 items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                <LeafIcon weight="fill" />
                {recipe.diet.charAt(0).toUpperCase() + recipe.diet.slice(1)}
              </span>
            )}
            <button
              type="button"
              onClick={handleCopyRecipe}
              aria-live="polite"
              className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none ${
                isCopied
                  ? "border-green-500 bg-green-500 text-green-50"
                  : "border-green-200 text-green-700 hover:bg-green-50"
              }`}
            >
              {isCopied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              {isCopied ? "Copiada!" : "Copiar receita"}
            </button>
          </div>
        </div>
        {recipe.description && (
          <Text className="font-maitree text-sm text-gray-600">
            {recipe.description}
          </Text>
        )}
      </div>

      {/* Meta Info */}
      <div className="flex flex-wrap gap-2 text-xs text-green-700 md:gap-4">
        {recipe.servings && (
          <div className="flex items-center gap-1.5 rounded-md bg-green-50 px-2.5 py-1.5">
            <UsersIcon size={16} />
            <span>{recipe.servings} porções</span>
          </div>
        )}
        {totalTime > 0 && (
          <div className="flex items-center gap-1.5 rounded-md bg-green-50 px-2.5 py-1.5">
            <ClockIcon size={16} />
            <span>Tempo total: {totalTime}min</span>
          </div>
        )}
      </div>

      {/* Ingredients */}
      {recipe.ingredients?.length > 0 && (
        <div className="flex flex-col gap-2 rounded-lg bg-green-50/50 p-3 md:p-4">
          <div className="flex items-center gap-2 text-green-800">
            <CookingPotIcon size={18} />
            <Text type={Text.Type.BodyFour} className="font-lora font-semibold">
              Ingredientes
            </Text>
          </div>
          <ul className="grid grid-cols-1 gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
            {recipe.ingredients.map((ing, idx) => (
              <li key={idx} className="flex items-baseline gap-2 text-gray-700">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-green-700" />
                <div className="flex flex-1 flex-col">
                  <span className="font-maitree text-sm">
                    {ing.name}{" "}
                    {ing.quantity && (
                      <span className="font-semibold text-green-900">
                        ({ing.quantity})
                      </span>
                    )}
                  </span>
                  {ing.notes && (
                    <span className="text-xs text-gray-500 italic">
                      {ing.notes}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Steps */}
      {recipe.steps?.length > 0 && (
        <div className="flex flex-col gap-3">
          <Text
            type={Text.Type.BodyFour}
            className="font-lora font-semibold text-green-800 max-md:hidden"
          >
            Modo de Preparo
          </Text>
          {/* No mobile o preparo começa recolhido para a receita não virar vários scrolls. */}
          <button
            type="button"
            onClick={() => setAreStepsOpen((open) => !open)}
            aria-expanded={areStepsOpen}
            className="font-lora flex w-full cursor-pointer items-center justify-between rounded-lg border border-green-200 px-3 py-2.5 text-sm font-semibold text-green-800 transition-colors hover:bg-green-50 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none md:hidden"
          >
            <span>
              Modo de preparo · {recipe.steps.length}{" "}
              {recipe.steps.length === 1 ? "passo" : "passos"}
            </span>
            <CaretDownIcon
              size={16}
              className={`transition-transform ${areStepsOpen ? "rotate-180" : ""}`}
            />
          </button>
          <div
            className={`flex flex-col gap-3 ${areStepsOpen ? "" : "max-md:hidden"}`}
          >
            {recipe.steps.map((step, idx) => (
              <div key={idx} className="flex gap-3 text-sm">
                <span className="font-lora flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-700">
                  {idx + 1}
                </span>
                <Text className="font-maitree flex-1 pt-0.5 leading-relaxed text-gray-700">
                  {step}
                </Text>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tips & storage */}
      {(!!recipe.tips?.length || !!recipe.storage) && (
        <div className="flex flex-col gap-3 rounded-lg border border-green-100 p-3 md:p-4">
          {!!recipe.tips?.length && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-green-800">
                <LightbulbIcon size={18} />
                <Text
                  type={Text.Type.BodyFour}
                  className="font-lora font-semibold"
                >
                  Dicas
                </Text>
              </div>
              <ul className="flex flex-col gap-1.5">
                {recipe.tips.map((tip, idx) => (
                  <li
                    key={idx}
                    className="font-maitree flex items-baseline gap-2 text-sm text-gray-700"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-green-700" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {recipe.storage && (
            <div className="flex items-start gap-2 text-sm text-gray-700">
              <SnowflakeIcon size={18} className="shrink-0 text-green-800" />
              <span className="font-maitree">{recipe.storage}</span>
            </div>
          )}
        </div>
      )}

      {publishedSlug ? (
        <div className="flex items-center justify-between gap-3 rounded-lg bg-green-100 py-2 pr-2 pl-3">
          <span className="font-lora flex items-center gap-1.5 text-sm font-semibold text-green-700">
            <CheckIcon size={16} />
            Salva nas suas receitas
          </span>
          <Link
            href={`/recipes/${publishedSlug}`}
            className="font-lora flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-green-800 transition-colors hover:bg-green-50 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none"
          >
            Ver receita
            <ArrowRightIcon size={12} weight="bold" />
          </Link>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsPublishOpen(true)}
          className="font-lora flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-green-500 px-4 py-2.5 text-sm font-semibold text-green-50 transition-colors hover:bg-green-600 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none"
        >
          <PaperPlaneTiltIcon size={16} />
          Publicar receita
        </button>
      )}

      {/* Placeholder messages use ids <= 0 until the server answers. */}
      {messageId !== undefined &&
        messageId > 0 &&
        recipeIndex !== undefined &&
        (canRate || feedback) && (
          <RecipeFeedback
            messageId={messageId}
            recipeIndex={recipeIndex}
            initialRating={feedback?.rating}
          />
        )}

      {isPublishOpen && (
        <PublishRecipeModal
          recipe={recipe}
          open={isPublishOpen}
          onOpenChange={setIsPublishOpen}
          source={
            messageId !== undefined && recipeIndex !== undefined
              ? { messageId, recipeIndex }
              : undefined
          }
          onPublished={setPublishedSlug}
        />
      )}
    </div>
  );
}
