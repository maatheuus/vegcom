import LogoLoader from "@/features/account/components/(recipes)/LogoLoader";
import { BrotoCustomIcon } from "@icons";
import {
  BrotoAvatar,
  BrotoMobileLabel,
} from "@/features/chat/components/chat/ChatHandler/BrotoAvatar";
import type { LastMessage } from "@/features/chat/api/types";
import type { UsageStats } from "@/shared/api/ai/ai";
import LoadingDots from "@/shared/components/ui/Loadings/LoadingDots";
import Button from "@/shared/ui/Button";
import Col from "@/shared/ui/Layout/Helpers/Col";
import Text from "@/shared/ui/Text";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/shared/ui/Tooltip";
import {
  ArrowRightIcon,
  CircleNotchIcon,
  InfoIcon,
  LockIcon,
  PaperPlaneRightIcon,
} from "@phosphor-icons/react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import MarkdownRenderer from "./ChatHandler/MarkdownRenderer";
import MessageBubble from "./ChatHandler/MessageBubble";
import { groupMessages } from "./utils/groupMessages";

interface ChatWindowProps {
  messages: LastMessage[];
  isLoading?: boolean;
  isGenerating?: boolean;
  /** Text of the answer still being generated (streamed). */
  streamingContent?: string;
  onSendMessage: (content: string) => Promise<void>;
  onRegenerate?: () => void;
  isRegenerateDisabled?: boolean;
  onCancel?: () => void;
  defaultMessage?: string;
  usageStats?: UsageStats;
}

export default function ChatWindow({
  messages,
  isLoading = false,
  isGenerating = false,
  streamingContent = "",
  onSendMessage,
  onRegenerate,
  isRegenerateDisabled = false,
  onCancel,
  defaultMessage = "",
  usageStats,
}: ChatWindowProps) {
  const searchParams = useSearchParams();
  const promptParam = searchParams.get("prompt");

  const isLimitReached = usageStats !== undefined && usageStats.remaining === 0;
  const [messageInput, setMessageInput] = useState(defaultMessage);
  const [showScrollButton, setShowScrollButton] = useState<boolean | null>(
    false,
  );

  const [hasNewMessages, setHasNewMessages] = useState(false);
  const [containerEl, setContainerEl] = useState<HTMLDivElement | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const lastMessageCountRef = useRef(0);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const isEndVisibleRef = useRef(true);
  // While the smooth scroll runs, the scroll handler would show the button again.
  const isAutoScrollingRef = useRef(false);

  const groupedMessages = groupMessages(messages);

  const containerRefCallback = (el: HTMLDivElement | null) => {
    setContainerEl(el);
  };

  const scrollToBottom = useCallback(() => {
    // Already at the bottom there is no scroll event to clear the flag.
    isAutoScrollingRef.current = !isEndVisibleRef.current;
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
    setHasNewMessages(false);
    setShowScrollButton(false);
  }, []);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    const newHeight = Math.min(textarea.scrollHeight, 250);
    textarea.style.height = `${newHeight}px`;
  }, [messageInput]);

  useEffect(() => {
    const container = containerEl;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const isAtBottom = Math.abs(scrollHeight - scrollTop - clientHeight) < 50;

      isEndVisibleRef.current = isAtBottom;

      if (isAtBottom) {
        isAutoScrollingRef.current = false;
        setShowScrollButton(false);
        setHasNewMessages(false);
      } else if (!isAutoScrollingRef.current) {
        setShowScrollButton(true);
      }
    };

    // The user taking over the scroll cancels the auto scroll.
    const cancelAutoScroll = () => {
      isAutoScrollingRef.current = false;
    };

    container.addEventListener("scroll", handleScroll);
    container.addEventListener("wheel", cancelAutoScroll, { passive: true });
    container.addEventListener("touchstart", cancelAutoScroll, {
      passive: true,
    });

    handleScroll();

    return () => {
      container.removeEventListener("scroll", handleScroll);
      container.removeEventListener("wheel", cancelAutoScroll);
      container.removeEventListener("touchstart", cancelAutoScroll);
    };
  }, [containerEl]);

  useEffect(() => {
    const newCount = messages?.length || 0;
    if (newCount > lastMessageCountRef.current) {
      if (isEndVisibleRef.current) {
        messagesEndRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "end",
        });
        setHasNewMessages(false);
      } else {
        setHasNewMessages(true);
        setShowScrollButton(true);
      }
    }
    lastMessageCountRef.current = newCount;
  }, [messages?.length]);

  useEffect(() => {
    if (streamingContent && isEndVisibleRef.current) {
      messagesEndRef.current?.scrollIntoView({ block: "end" });
    }
  }, [streamingContent]);

  useEffect(() => {
    if (promptParam) {
      const decodedPrompt = decodeURIComponent(promptParam);
      setMessageInput(decodedPrompt);

      window.history.replaceState(null, "", "/chat?tab=chat");
    }
  }, [promptParam]);

  const handleSubmit = async () => {
    if (!messageInput.trim() || isGenerating || isLimitReached) return;
    const query = messageInput.trim();
    setMessageInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setTimeout(scrollToBottom, 100);
    await onSendMessage(query);
  };

  if (isLoading) {
    return (
      <div className="flex h-full flex-1 items-center justify-center">
        <LogoLoader loading={true} className="my-auto" />
      </div>
    );
  }

  return (
    <Col className="h-full w-full justify-end">
      <div className="flex h-full">
        <Col className="relative min-h-0 flex-1">
          <div className="relative min-h-0 flex-1">
            <div
              ref={containerRefCallback}
              className="style-scrollbar h-full overflow-y-auto p-4"
            >
              <div className="mx-auto max-w-4xl space-y-4">
                {groupedMessages.length === 0 && !isGenerating ? (
                  <div className="mt-12 space-y-2 text-center md:mt-16">
                    <div className="mx-auto w-fit rounded-full bg-green-500 p-2">
                      <BrotoCustomIcon
                        size={32}
                        className="text-green-50 opacity-90"
                      />
                    </div>
                    <div className="space-y-2">
                      <Text
                        as="h1"
                        type={Text.Type.BodyTwo}
                        weight={Text.Weight.SemiBold}
                        className="font-lora text-green-200 italic"
                      >
                        Como posso ajudar você hoje?
                      </Text>
                    </div>
                  </div>
                ) : (
                  groupedMessages.map((group, index) => {
                    const isLastGroup = index === groupedMessages.length - 1;
                    if (
                      isLastGroup &&
                      group.role === "assistant" &&
                      isGenerating
                    ) {
                      return null;
                    }

                    return (
                      <MessageBubble
                        key={group.id}
                        group={group}
                        onRegenerate={
                          isLastGroup &&
                          group.role === "assistant" &&
                          !isGenerating
                            ? onRegenerate
                            : undefined
                        }
                        isRegenerateDisabled={isRegenerateDisabled}
                        canRateRecipes={
                          isLastGroup && group.role === "assistant"
                        }
                      />
                    );
                  })
                )}

                {isGenerating && streamingContent ? (
                  <div className="animate-fadeIn flex w-full gap-3">
                    <BrotoAvatar />
                    <div className="w-full md:max-w-[85%]">
                      <BrotoMobileLabel />
                      <div className="w-full rounded-2xl text-green-900 md:w-fit md:bg-green-100 md:px-4 md:py-3">
                        <MarkdownRenderer content={streamingContent} />
                      </div>
                      <LoadingDots className="px-0 md:px-4" />
                    </div>
                  </div>
                ) : (
                  isGenerating && <LoadingDots haveBackground />
                )}
              </div>
              <div ref={messagesEndRef} />
            </div>

            <div className="absolute right-3 bottom-3 z-10 md:right-auto md:bottom-4 md:left-1/2 md:-translate-x-1/2">
              <AnimatePresence>
                {showScrollButton && (
                  <motion.button
                    key="scroll-to-bottom"
                    onClick={scrollToBottom}
                    aria-label="Ir para a última mensagem"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 48 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="relative flex size-10 cursor-pointer items-center justify-center rounded-full border border-green-500 bg-green-50 shadow-lg"
                  >
                    <ArrowRightIcon
                      size={16}
                      className="rotate-90 text-green-500"
                    />
                    {hasNewMessages && (
                      <div className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500"></span>
                      </div>
                    )}
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="mx-auto mb-2 w-full max-w-4xl space-y-1.5 md:space-y-4">
            {isLimitReached && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-amber-700">
                <LockIcon size={16} className="shrink-0" />
                <span className="text-sm">
                  Você atingiu o limite semanal de{" "}
                  <strong>{usageStats?.limit}</strong> mensagens.
                  {!usageStats?.isPremium && (
                    <>
                      {" "}
                      Faça upgrade para o plano{" "}
                      <Link
                        href="/account/subscription"
                        className="font-semibold underline hover:text-amber-900"
                      >
                        Premium
                      </Link>{" "}
                      para continuar.
                    </>
                  )}{" "}
                  Limite reseta no dia{" "}
                  {usageStats?.resetDate
                    ? new Date(usageStats.resetDate).toLocaleDateString(
                        "pt-BR",
                        { day: "numeric", month: "long" },
                      )
                    : "domingo"}
                  .
                </span>
              </div>
            )}

            <div className="flex items-end gap-x-2 px-3 md:gap-x-4">
              <div
                className={`flex w-full items-center rounded-xl border bg-transparent p-2 transition-all ${
                  isLimitReached
                    ? "border-gray-300 opacity-60"
                    : "border-green-500 focus-within:border-green-600"
                }`}
              >
                <textarea
                  ref={textareaRef}
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit();
                    }
                  }}
                  aria-label="Digite sua mensagem"
                  placeholder={
                    isLimitReached
                      ? "Limite semanal atingido..."
                      : "Digite sua mensagem..."
                  }
                  disabled={(isGenerating && !onCancel) || isLimitReached}
                  className="style-scrollbar font-lora my-auto max-h-[200px] w-full flex-1 resize-none overflow-y-auto bg-transparent px-2 text-base text-green-500 placeholder:text-green-200 focus:ring-0 focus:outline-none disabled:cursor-not-allowed md:max-h-[400px]"
                  rows={1}
                />
              </div>

              <Button.Icon
                onClick={isGenerating && onCancel ? onCancel : handleSubmit}
                disabled={
                  (!messageInput.trim() && !isGenerating) ||
                  isLimitReached ||
                  isGenerating
                }
                className="group relative flex size-10 items-center justify-center rounded-full bg-green-500 text-green-50 hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-50"
                icon={
                  isGenerating ? (
                    <CircleNotchIcon size={16} className="animate-spin" />
                  ) : (
                    <PaperPlaneRightIcon size={16} />
                  )
                }
              />
            </div>

            <div className="ml-auto w-full pr-3 text-right">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger className="cursor-text">
                    <div className="flex cursor-help items-center justify-end gap-1">
                      <div className="font-lora flex text-right text-xs text-green-200">
                        {usageStats && !isLimitReached ? (
                          usageStats.remaining
                        ) : (
                          <div className="mr-1 inline w-6 animate-pulse rounded-sm bg-green-100 py-0.5" />
                        )}{" "}
                        de{" "}
                        {usageStats && !isLimitReached ? (
                          usageStats.limit
                        ) : (
                          <div className="mx-1 inline w-6 animate-pulse rounded-sm bg-green-100 py-0.5" />
                        )}{" "}
                        mensagens restantes esta semana
                      </div>
                      <InfoIcon
                        size={16}
                        className="inline text-green-200"
                      />{" "}
                    </div>
                  </TooltipTrigger>
                  <TooltipContent className="mr-2 mb-2 flex items-start">
                    <Text type={Text.Type.BodyFour} className="text-green-50">
                      Me ajuda a comprar um café <br /> pra continuar sua
                      conversa :)
                    </Text>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </Col>
      </div>
    </Col>
  );
}
