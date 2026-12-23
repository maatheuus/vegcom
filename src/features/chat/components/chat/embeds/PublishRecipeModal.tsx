import { useCreateRecipeDraft } from "@/features/new-recipe/api/queries/getNewRecipesApiClient";
import { BrotoCustomIcon } from "@icons";
import {
  CATEGORIES,
  DIFFICULTIES,
} from "@/features/new-recipe/components/steps/constants";
import {
  formatPreparationTime,
  toCategoryOptionValue,
} from "@/features/new-recipe/utils";
import { toast } from "@/shared/hooks/use-toast";
import Button from "@/shared/ui/Button";
import { Checkbox } from "@/shared/ui/Checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/Dialog";
import { Input } from "@/shared/ui/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/Select";
import Textarea from "@/shared/ui/TextArea";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { GeneratedRecipe } from "./RecipeEmbed";

interface Props {
  recipe: GeneratedRecipe;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Chat message the recipe came from, so it stays marked as published. */
  source?: { messageId: number; recipeIndex: number };
  onPublished: (slug: string) => void;
}

const toCookTime = (recipe: GeneratedRecipe) => {
  const total = (recipe.prepTimeMinutes || 0) + (recipe.cookTimeMinutes || 0);
  return formatPreparationTime(
    String(Math.floor(total / 60)),
    String(total % 60),
  );
};

const toIngredientLine = ({
  name,
  quantity,
  notes,
}: GeneratedRecipe["ingredients"][number]) =>
  [quantity ? `${name} (${quantity})` : name, notes].filter(Boolean).join(", ");

const fieldClass =
  "font-maitree flex flex-col gap-1.5 text-sm font-semibold text-green-800";
const selectTriggerClass =
  "font-lora min-h-[42px] rounded-xl! focus-within:ring-1 [&_span]:data-[slot=select-value]:font-semibold";
const readOnlyClass =
  "flex min-h-[42px] items-center font-normal text-green-900";

export default function PublishRecipeModal({
  recipe,
  open,
  onOpenChange,
  source,
  onPublished,
}: Props) {
  const router = useRouter();
  const { mutateAsync: createDraft, isPending } = useCreateRecipeDraft();

  const [title, setTitle] = useState(recipe.title);
  const [description, setDescription] = useState(recipe.description);
  // Servings stay fixed: the ingredient quantities were generated for them.
  // The recipe form stores servings as a plain number.
  const servings = recipe.servings ? String(recipe.servings) : "";
  const [category, setCategory] = useState(
    toCategoryOptionValue(recipe.category),
  );
  const [difficulty, setDifficulty] = useState(
    recipe.difficulty?.toLowerCase() ?? "",
  );
  const [aiBadge, setAiBadge] = useState(true);

  const isValid =
    title.trim().length >= 4 &&
    description.trim().length >= 10 &&
    !!servings.trim() &&
    !!category &&
    !!difficulty;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isValid) return;

    const cookingNotes = [
      ...(recipe.tips ?? []),
      ...(recipe.storage ? [recipe.storage] : []),
    ];

    try {
      const { data } = await createDraft({
        title: title.trim(),
        description: description.trim(),
        quantity: servings.trim(),
        cookTime: toCookTime(recipe),
        category: category.toUpperCase(),
        difficulty: difficulty.toUpperCase(),
        steps: {
          ingredients: recipe.ingredients.map(toIngredientLine),
          instructions: recipe.steps,
          cookingNotes,
        },
        aiBadge,
        sourceMessageId: source?.messageId,
        sourceRecipeIndex: source?.recipeIndex,
      });
      onPublished(data.slug);
      toast({
        title: "Rascunho salvo!",
        description: "Adicione uma foto para enviar a receita para revisão.",
        variant: "success",
      });
      onOpenChange(false);
      router.push(`/edit-recipe/${data.slug}`);
    } catch (error) {
      const code =
        error && typeof error === "object" && "code" in error
          ? error.code
          : undefined;
      const message =
        code === "RECIPE_LIMIT_FREE"
          ? "Você atingiu o limite de 3 receitas do plano grátis. Assine o Premium para publicar mais."
          : code === "RECIPE_LIMIT_PREMIUM"
            ? "Você atingiu o limite de 12 receitas do Premium."
            : "Tente novamente mais tarde.";
      toast({
        title: "Não foi possível salvar o rascunho",
        description: message,
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="style-scrollbar max-h-[90dvh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle className="font-lora pr-8 font-semibold text-green-800">
              Publicar receita
            </DialogTitle>
            <DialogDescription className="font-maitree text-sm text-gray-600">
              Confira os dados. A receita fica salva como rascunho até você
              adicionar uma foto; depois ela vai para revisão.
            </DialogDescription>
          </DialogHeader>

          <label className={fieldClass}>
            Título
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>

          <label className={fieldClass}>
            Descrição
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <div className={fieldClass}>
              <span id="publish-category">Categoria</span>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger
                  aria-labelledby="publish-category"
                  className={selectTriggerClass}
                >
                  <SelectValue placeholder="Categoria" />
                </SelectTrigger>
                {/* The dialog sits at z-[99]; the default z-50 opens behind it. */}
                <SelectContent className="z-[100]">
                  {CATEGORIES.map((c) => (
                    <SelectItem
                      key={c.value}
                      value={c.value}
                      className="font-maitree"
                    >
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className={fieldClass}>
              <span id="publish-difficulty">Dificuldade</span>
              <Select value={difficulty} onValueChange={setDifficulty}>
                <SelectTrigger
                  aria-labelledby="publish-difficulty"
                  className={selectTriggerClass}
                >
                  <SelectValue placeholder="Dificuldade" />
                </SelectTrigger>
                <SelectContent className="z-[100]">
                  {DIFFICULTIES.map((d) => (
                    <SelectItem
                      key={d.value}
                      value={d.value}
                      className="font-maitree"
                    >
                      {d.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className={fieldClass}>
              Porções
              <p className={readOnlyClass}>{servings} porções</p>
            </div>
            <div className={fieldClass}>
              Tempo de preparo
              <p className={readOnlyClass}>{toCookTime(recipe)}</p>
            </div>
          </div>

          <p className="font-maitree text-xs text-gray-500">
            Porções, tempo, {recipe.ingredients.length} ingredientes e{" "}
            {recipe.steps.length} passos vêm do Broto. Você pode ajustar tudo na
            próxima tela.
          </p>

          <div className="flex flex-col gap-2 rounded-lg border border-green-100 bg-green-50/60 p-3">
            <label className="font-maitree flex cursor-pointer items-center gap-2.5 text-sm text-green-800">
              <Checkbox
                checked={aiBadge}
                onCheckedChange={(checked) => setAiBadge(checked === true)}
                className="size-5 cursor-pointer rounded-md border-2 border-green-500 data-[state=checked]:bg-green-500 [&_svg]:fill-green-50"
              />
              Mostrar o selo &quot;Criada com o Broto&quot; na receita
            </label>
            {aiBadge && (
              <p className="font-maitree flex items-start gap-2 text-xs text-green-700">
                <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-green-500">
                  <BrotoCustomIcon size={12} className="text-green-50" />
                </span>
                Obrigado por criar essa receita com o Broto! O selo ajuda a
                comunidade a conhecer o assistente.
              </p>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="submit"
              disabled={!isValid || isPending}
              className="w-full"
            >
              {isPending ? "Salvando..." : "Salvar rascunho"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
