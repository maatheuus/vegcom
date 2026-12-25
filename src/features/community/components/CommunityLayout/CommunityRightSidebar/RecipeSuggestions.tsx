"use client";

import type { GetRecipesResponse } from "@/features/recipes/api/types";
import Col from "@/shared/ui/Layout/Helpers/Col";
import Row from "@/shared/ui/Layout/Helpers/Row";
import Text from "@/shared/ui/Text";
import { ArrowBendUpRightIcon } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { memo } from "react";

interface RecipeSuggestionsProps {
  data: GetRecipesResponse | undefined;
  isLoading: boolean;
}
const RecipeSuggestions = memo(
  ({ data, isLoading }: RecipeSuggestionsProps) => {
    const recipes = data?.data
      ? [...data.data].sort(() => Math.random() - 0.5).slice(0, 3)
      : [];

    return (
      <Col className="gap-y-3 rounded-2xl border border-green-100 bg-white p-4">
        <Row className="items-center gap-x-2">
          <Text
            as="p"
            type={Text.Type.BodyFour}
            weight={Text.Weight.Bold}
            className="font-lora text-green-500 italic"
          >
            Receitas pra você
          </Text>
          <Link
            href="/recipes"
            aria-label="Ver todas as receitas"
            className="relative ml-auto text-green-500/60 transition-colors after:absolute after:top-1/2 after:left-1/2 after:size-10 after:-translate-1/2 hover:text-green-500"
          >
            <ArrowBendUpRightIcon size={14} aria-hidden />
          </Link>
        </Row>

        {isLoading ? (
          <Col className="gap-y-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-14 animate-pulse rounded-lg bg-green-100"
              />
            ))}
          </Col>
        ) : recipes.length === 0 ? (
          <Text
            as="p"
            type={Text.Type.BodyFive}
            className="font-maitree text-green-500/60"
          >
            Parece que a geladeira está vazia.
          </Text>
        ) : (
          <Col className="gap-y-1.5">
            {recipes.map((recipe) => (
              <Link
                key={recipe.id}
                href={`/recipes/${recipe.slug}`}
                className="group block"
              >
                <Row className="-mx-1.5 items-center gap-x-3 rounded-xl p-1.5 transition-colors hover:bg-green-100/60">
                  {recipe.images?.[0] && (
                    <div className="relative size-11 shrink-0 overflow-hidden rounded-lg">
                      <Image
                        src={recipe.images[0]}
                        alt={recipe.title}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <Col className="min-w-0 gap-y-0.5">
                    <Text
                      as="p"
                      type={Text.Type.BodyFive}
                      weight={Text.Weight.Bold}
                      className="font-lora line-clamp-1 text-green-500"
                    >
                      {recipe.title}
                    </Text>
                    {recipe.cookTime && (
                      <Text
                        as="span"
                        type={Text.Type.BodyFive}
                        className="font-maitree text-green-500/60"
                      >
                        {recipe.cookTime}
                      </Text>
                    )}
                  </Col>
                </Row>
              </Link>
            ))}
          </Col>
        )}
      </Col>
    );
  },
);

RecipeSuggestions.displayName = "RecipeSuggestions";

export default RecipeSuggestions;
