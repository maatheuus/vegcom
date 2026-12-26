import { toast } from "@/shared/hooks/use-toast";
import Button from "@/shared/ui/Button";
import Col from "@/shared/ui/Layout/Helpers/Col";
import Row from "@/shared/ui/Layout/Helpers/Row";
import Text from "@/shared/ui/Text";
import {
  ArrowClockwiseIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CheckIcon,
  CopyIcon,
  ShareNetworkIcon,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import RecipeEmbed, { type GeneratedRecipe } from "../embeds/RecipeEmbed";
import SiteEventCard from "../embeds/SiteEventCard";
import SitePlaceCard from "../embeds/SitePlaceCard";
import SiteRecipeCard from "../embeds/SiteRecipeCard";
import type { MessageGroup } from "../utils/groupMessages";
import { buildChatShareMessage, messageToPlainText } from "../utils/plainText";
import { BrotoAvatar, BrotoMobileLabel } from "./BrotoAvatar";
import MarkdownRenderer from "./MarkdownRenderer";

interface MessageBubbleProps {
  group: MessageGroup;
  showActions?: boolean;
  onRegenerate?: () => void;
  isRegenerateDisabled?: boolean;
  /** True for the latest Broto reply: its recipes can be rated. */
  canRateRecipes?: boolean;
  onShare?: (message: string) => void;
  onCopy?: (message: string) => void;
}

const actionClass =
  "font-lora flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs text-green-700 transition-colors hover:bg-green-100 hover:text-green-900 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 max-md:p-2.5";

const MessageBubble: React.FC<MessageBubbleProps> = ({
  group,
  onRegenerate,
  isRegenerateDisabled = false,
  canRateRecipes = false,
}) => {
  const isUser = group.role === "user";

  const [currentIndex, setCurrentIndex] = useState(group.versions.length - 1);
  const [messageCopied, setMessageCopied] = useState(false);

  useEffect(() => {
    setCurrentIndex(group.versions.length - 1);
  }, [group.versions.length]);

  const currentMessage = group.versions[currentIndex];
  const generatedRecipes = currentMessage.metadata?.recipes as
    GeneratedRecipe[] | undefined;
  const siteRecipes = currentMessage.metadata?.siteRecipes;
  const sitePlaces = currentMessage.metadata?.sitePlaces;
  const siteEvents = currentMessage.metadata?.siteEvents;
  const siteResults = { siteRecipes, sitePlaces, siteEvents };
  const totalVersions = group.versions.length;

  const messageText =
    currentMessage.metadata?.messageContent || currentMessage.content;

  const handleCopy = async () => {
    const text = isUser
      ? currentMessage.content
      : messageToPlainText(messageText, generatedRecipes, siteResults);

    try {
      await navigator.clipboard.writeText(text);
      setMessageCopied(true);
      setTimeout(() => setMessageCopied(false), 2000);
      toast({
        title: "Copiado!",
        description: generatedRecipes?.length
          ? "Resposta e receita copiadas para a área de transferência."
          : "Mensagem copiada para a área de transferência.",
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

  const handleShare = async () => {
    const text = buildChatShareMessage(
      messageText,
      generatedRecipes,
      siteResults,
    );
    const title =
      generatedRecipes?.length === 1
        ? generatedRecipes[0].title
        : "Dica do Broto · VegCom";
    // The chat itself is private, so the link points to the site.
    const url = window.location.origin;

    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
      } else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        toast({
          title: "Pronto para compartilhar",
          description:
            "Seu navegador não abre o menu de compartilhar, então copiamos o texto.",
          variant: "success",
        });
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        console.error("Erro ao compartilhar:", error);
      }
    }
  };

  return (
    <Row
      className={`gap-3 ${isUser ? "flex-row-reverse" : ""} animate-fadeIn w-full`}
    >
      {!isUser && <BrotoAvatar />}
      <Col
        className={`group relative w-fit ${isUser ? "max-w-[85%] items-end" : "max-w-[85%] items-start max-md:w-full max-md:max-w-full"}`}
      >
        {!isUser && <BrotoMobileLabel />}
        <div
          className={`relative rounded-2xl ${
            isUser
              ? "bg-green-500 px-4 py-3 text-green-50"
              : "w-full bg-green-100 px-4 py-3 text-green-900"
          }`}
        >
          {isUser ? (
            <Text
              as="p"
              className="font-maitree text-sm leading-relaxed whitespace-pre-wrap"
            >
              {currentMessage.metadata?.error ||
                currentMessage.metadata?.messageContent ||
                currentMessage.content}
            </Text>
          ) : (
            <MarkdownRenderer
              content={
                currentMessage.metadata?.messageContent ||
                currentMessage.content
              }
            />
          )}

          {siteRecipes && siteRecipes.length > 0 && !isUser && (
            <div className="mt-4 flex w-full flex-col gap-2">
              {siteRecipes.map((recipe) => (
                <SiteRecipeCard key={recipe.slug} recipe={recipe} />
              ))}
            </div>
          )}

          {sitePlaces && sitePlaces.length > 0 && !isUser && (
            <div className="mt-4 flex w-full flex-col gap-2">
              {sitePlaces.map((place) => (
                <SitePlaceCard key={place.id} place={place} />
              ))}
            </div>
          )}

          {siteEvents && siteEvents.length > 0 && !isUser && (
            <div className="mt-4 flex w-full flex-col gap-2">
              {siteEvents.map((event) => (
                <SiteEventCard key={event.id} event={event} />
              ))}
            </div>
          )}

          {generatedRecipes && generatedRecipes.length > 0 && !isUser && (
            <div className="mt-4 flex w-full flex-col gap-3">
              {generatedRecipes.map((recipe, index) => (
                <RecipeEmbed
                  key={index}
                  recipe={recipe}
                  messageId={currentMessage.id}
                  recipeIndex={index}
                  feedback={currentMessage.recipeFeedbacks?.find(
                    (item) => item.recipeIndex === index,
                  )}
                  // Older versions of a regenerated reply are deleted on the server.
                  canRate={canRateRecipes && currentIndex === totalVersions - 1}
                />
              ))}
            </div>
          )}
        </div>

        {isUser && (
          <div className="mt-1 flex w-full items-center justify-end px-2 transition-all duration-200 select-none group-hover:visible group-hover:opacity-100 md:h-6 [@media(hover:hover)]:invisible [@media(hover:hover)]:opacity-0">
            <Button.Icon
              onClick={handleCopy}
              aria-label="Copiar mensagem"
              className="rounded p-2.5 text-green-500 transition-colors hover:bg-green-100 md:p-1"
              variant="text"
              icon={
                messageCopied ? <CheckIcon size={16} /> : <CopyIcon size={16} />
              }
            />
          </div>
        )}

        {!isUser && (
          <div className="mt-1 flex w-full items-center justify-between select-none md:h-6 md:px-2">
            {totalVersions > 1 ? (
              <div className="flex items-center gap-2 text-xs font-bold text-green-700">
                <button
                  onClick={() =>
                    setCurrentIndex((prev) => Math.max(0, prev - 1))
                  }
                  disabled={currentIndex === 0}
                  aria-label="Versão anterior"
                  className="rounded-full p-2.5 transition-colors hover:bg-green-100 hover:text-green-900 disabled:cursor-not-allowed disabled:opacity-30 md:p-1"
                >
                  <CaretLeftIcon size={14} weight="bold" />
                </button>

                <span className="font-lora">
                  {currentIndex + 1} / {totalVersions}
                </span>

                <button
                  onClick={() =>
                    setCurrentIndex((prev) =>
                      Math.min(totalVersions - 1, prev + 1),
                    )
                  }
                  disabled={currentIndex === totalVersions - 1}
                  aria-label="Próxima versão"
                  className="rounded-full p-2.5 transition-colors hover:bg-green-100 hover:text-green-900 disabled:cursor-not-allowed disabled:opacity-30 md:p-1"
                >
                  <CaretRightIcon size={14} weight="bold" />
                </button>
              </div>
            ) : null}

            <div className="flex items-center justify-end gap-1">
              {onRegenerate && (
                <button
                  type="button"
                  onClick={onRegenerate}
                  disabled={isRegenerateDisabled || totalVersions > 2}
                  title="Gerar outra resposta"
                  className={actionClass}
                >
                  <ArrowClockwiseIcon size={14} />
                  <span className="max-md:sr-only">Refazer</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCopy}
                className={actionClass}
              >
                {messageCopied ? (
                  <CheckIcon size={14} />
                ) : (
                  <CopyIcon size={14} />
                )}
                <span className="max-md:sr-only">
                  {messageCopied ? "Copiado" : "Copiar"}
                </span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className={actionClass}
              >
                <ShareNetworkIcon size={14} />
                <span className="max-md:sr-only">Compartilhar</span>
              </button>
            </div>
          </div>
        )}
      </Col>
    </Row>
  );
};

export default MessageBubble;
