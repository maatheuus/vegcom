"use client";

import Button from "@/shared/ui/Button";
import Text from "@/shared/ui/Text";
import { CookingPotIcon } from "@phosphor-icons/react/dist/ssr";

interface Props {
  title?: string;
  description?: string;
  actionLabel?: string;
  actionLink?: string;
}

export default function RecipeEmptyState({
  title = "Nenhuma receita encontrada",
  description = "Parece que ainda não temos receitas nesta categoria.",
  actionLabel,
  actionLink,
}: Props) {
  return (
    <div className="flex min-h-[300px] w-full flex-col items-center justify-center gap-6 bg-green-50/50 p-8 text-center">
      {/* CSS enter animation: hidden from the first paint, so nothing
          flashes before it runs. */}
      <div className="animate-in fade-in-0 zoom-in-95 flex h-20 w-20 items-center justify-center rounded-full bg-green-100/80 text-green-600 shadow-sm ![animation-duration:400ms] [animation-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none">
        <CookingPotIcon size={40} weight="duotone" />
      </div>

      <div className="animate-in fade-in-0 slide-in-from-bottom-2 max-w-md space-y-2 ![animation-duration:400ms] [animation-delay:80ms] [animation-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none">
        <Text
          as="h3"
          className="font-maitree text-xl font-semibold text-green-500 md:text-2xl"
        >
          {title}
        </Text>
        <Text as="p" className="font-lora text-green-500/80">
          {description}
        </Text>

        {actionLabel && actionLink ? (
          <div className="pt-4">
            <Button.Link
              href={actionLink}
              className="font-lora bg-green-500 py-2 text-green-50 hover:bg-green-100 hover:text-green-500"
            >
              {actionLabel}
            </Button.Link>
          </div>
        ) : (
          <div className="pt-4">
            <Button.Link
              href="/new-recipe"
              className="font-lora bg-green-500 py-2 text-green-50 hover:bg-green-100 hover:text-green-500"
            >
              Adicionar receita
            </Button.Link>
          </div>
        )}
      </div>
    </div>
  );
}
