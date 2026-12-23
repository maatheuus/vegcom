"use client";

import { BrotoCustomIcon } from "@icons";
import {
  ReviewStatus,
  type DetailedRecipe,
} from "@/features/recipes/api/types";
import BackButton from "@/shared/ui/BackButton";
import Button from "@/shared/ui/Button";
import Col from "@/shared/ui/Layout/Helpers/Col";
import Row from "@/shared/ui/Layout/Helpers/Row";
import Text from "@/shared/ui/Text";
import clsx from "clsx";
import { memo } from "react";

import {
  ClockCountdownIcon,
  NotePencilIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useGetUser } from "../auth/api/queries/getAuthApiClient";
import DeleteRecipeButton from "./DeleteRecipeButton";
import RowHeaderData from "./RowHeaderData";
import SaveRecipeButton from "./SaveRecipeButton";
import ShareDropdown from "./ShareDropdown";

interface Props extends React.ComponentProps<"div"> {
  size?: "default" | "max" | "min";
  isRecipePage?: boolean;
  recipe?: DetailedRecipe;
  title?: string;
}

const REVIEW_STATUS_CONFIG = {
  [ReviewStatus.DRAFT]: {
    label: "Rascunho",
    tooltip:
      "Só você vê esta receita. Adicione pelo menos uma foto em Editar receita para enviá-la para revisão.",
    bgColor: "bg-gray-50",
    textColor: "text-gray-600",
    borderColor: "border-gray-200",
    Icon: NotePencilIcon,
  },
  [ReviewStatus.IN_REVIEW]: {
    label: "Em Análise",
    tooltip:
      "Sua receita foi enviada e está aguardando aprovação da nossa equipe. Ela será visível para todos após aprovação.",
    bgColor: "bg-amber-50",
    textColor: "text-amber-700",
    borderColor: "border-amber-200",
    Icon: ClockCountdownIcon,
  },
  [ReviewStatus.REJECTED]: {
    label: "Rejeitada",
    tooltip:
      "Sua receita foi analisada e não atendeu aos critérios da plataforma. Edite e reenvie para uma nova análise.",
    bgColor: "bg-red-50",
    textColor: "text-red-600",
    borderColor: "border-red-200",
    Icon: XCircleIcon,
  },
};

const RecipeDetailsHeader = memo(function RecipeDetailsHeader({
  className,
  recipe,
  title,
  isRecipePage,
  ...props
}: Props) {
  const { data: userData } = useGetUser();

  const {
    reviewStatus,
    slug: recipeSlug,
    id: recipeId,
    userId: recipeUserId,
    title: recipeTitle,
    aiBadge,
  } = recipe || {};
  const isOwner = !!userData && !!recipeUserId && userData.id === recipeUserId;

  return (
    <Col
      className={clsx("gap-y-2 border-b border-green-100 pb-4", className)}
      role="article"
      aria-label="Detalhes da receita"
      {...props}
    >
      {/* Mobile: Voltar and actions share the top row, title below at full
          width. Desktop: Voltar on top, actions beside the title. */}
      <div className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2">
        {isRecipePage && (
          <div className="col-start-1 row-start-1">
            <BackButton fallback="/recipes" />
          </div>
        )}

        <Text
          as="h1"
          type={Text.Type.HeadingThree}
          weight={Text.Weight.Medium}
          className={clsx(
            "font-lora font-semibold text-green-500",
            isRecipePage
              ? "col-span-2 row-start-2 md:col-span-1 md:col-start-1"
              : "col-span-2",
          )}
        >
          {title || recipe?.title}
        </Text>

        {isRecipePage && (
          <Row
            className="col-start-2 row-start-1 justify-end gap-x-3 md:row-start-2 md:self-start md:pt-2"
            role="group"
            aria-label="Ações da receita"
          >
            {isOwner && (
              <DeleteRecipeButton
                recipeId={recipeId!}
                recipeTitle={recipeTitle}
              />
            )}
            <SaveRecipeButton user={userData} recipeId={recipeId!} />
            <ShareDropdown
              title={title ?? recipeTitle ?? ""}
              recipeSlug={recipeSlug}
            />
          </Row>
        )}
      </div>

      {(aiBadge ||
        (reviewStatus && reviewStatus !== ReviewStatus.PUBLISHED)) && (
        <Row className="flex-wrap items-center gap-2">
          {reviewStatus && reviewStatus !== ReviewStatus.PUBLISHED && (
            <div
              tabIndex={0}
              className="group relative inline-flex w-fit cursor-help items-center outline-none"
            >
              {(() => {
                const config = REVIEW_STATUS_CONFIG[reviewStatus];
                if (!config) return null;
                const { Icon } = config;
                return (
                  <>
                    <div
                      className={clsx(
                        "flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all",
                        config.bgColor,
                        config.textColor,
                        config.borderColor,
                      )}
                    >
                      <Icon size={14} weight="fill" />
                      {config.label}
                    </div>
                    <div
                      className="pointer-events-none absolute top-full left-0 z-50 mt-2 w-72 rounded-lg border border-gray-200 bg-white px-4 py-3 text-xs leading-relaxed text-gray-600 opacity-0 shadow-lg transition-opacity duration-200 group-hover:pointer-events-auto group-hover:opacity-100 group-focus:pointer-events-auto group-focus:opacity-100 group-active:pointer-events-auto group-active:opacity-100"
                      role="tooltip"
                    >
                      {config.tooltip}
                    </div>
                  </>
                );
              })()}
            </div>
          )}
          {aiBadge && (
            <span className="font-maitree flex w-fit items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
              <BrotoCustomIcon size={14} />
              Criada com o Broto
            </span>
          )}
        </Row>
      )}

      {isRecipePage && (
        <Row
          className="flex-wrap items-center justify-start gap-2"
          role="list"
          aria-label="Informações da receita"
        >
          <RowHeaderData recipe={recipe} />
        </Row>
      )}
      {isOwner && isRecipePage && (
        <Button
          asChild
          className="font-lora h-11 w-full rounded-xl font-semibold transition-colors hover:bg-green-600 md:h-9 md:w-fit md:px-6"
        >
          <Link href={`/edit-recipe/${recipeSlug}`} replace>
            Editar receita
          </Link>
        </Button>
      )}
    </Col>
  );
});

export default RecipeDetailsHeader;
