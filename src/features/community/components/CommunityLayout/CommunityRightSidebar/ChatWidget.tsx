import { BrotoCustomIcon } from "@icons";
import { useGetUser } from "@/features/auth/api/queries/getAuthApiClient";
import MarkdownRenderer from "@/features/chat/components/chat/ChatHandler/MarkdownRenderer";
import { useQuickLogin } from "@/features/community/components/Menu/useQuickLogin";
import { QuickLoginModal } from "@/features/directory/components/QuickLoginModal";
import {
  useGenerateResponse,
  useGetUsageStats,
} from "@/shared/api/ai/queries/getAiApiClient";
import { getAccessToken } from "@/shared/api/axios/axiosInstance";
import Col from "@/shared/ui/Layout/Helpers/Col";
import Row from "@/shared/ui/Layout/Helpers/Row";
import Text from "@/shared/ui/Text";
import {
  ArrowBendUpRightIcon,
  ChefHatIcon,
  CircleNotchIcon,
  LockSimpleIcon,
  PaperPlaneRightIcon,
} from "@phosphor-icons/react";
import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type MouseEvent } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatWidget() {
  const router = useRouter();
  const { data: user } = useGetUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [chatId, setChatId] = useState<number>(0);
  const [hasRecipes, setHasRecipes] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const { mutateAsync: generateResponse, isPending } = useGenerateResponse();
  const { data: usageStats } = useGetUsageStats();
  const { requireLogin, loginDialog } = useQuickLogin();

  const isAuthenticated = !!user?.id;
  const isAtLimit = usageStats?.remaining === 0;

  const handleSend = async () => {
    const content = input.trim();
    if (!content || isPending || isAtLimit) return;

    setInput("");
    setHasRecipes(false);
    setMessages((prev) => [...prev, { role: "user", content }]);

    try {
      const response = await generateResponse({ query: content, chatId });

      if (response?.chatId) setChatId(response.chatId);

      if (response?.recipes?.length > 0 || response?.siteRecipes?.length)
        setHasRecipes(true);

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: response.messageContent ?? "..." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Ocorreu um erro. Tente novamente.",
        },
      ]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleOpenChatClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const opensElsewhere =
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (opensElsewhere || getAccessToken()) return;

    event.preventDefault();
    requireLogin("Entre para conversar com o Broto", () =>
      router.push("/chat"),
    );
  };

  return (
    <Col className="gap-y-3 rounded-2xl border border-green-100 bg-white p-4">
      <Row className="items-center gap-x-2">
        <BrotoCustomIcon size={18} className="text-green-500" />
        <Text
          as="p"
          type={Text.Type.BodyFour}
          weight={Text.Weight.Bold}
          className="font-lora text-green-500 italic"
        >
          Broto
        </Text>
        {messages.length > 0 && (
          <Link
            href={chatId ? `/chat/${chatId}` : "/chat"}
            className="font-maitree relative ml-auto text-sm text-green-200 transition-colors after:absolute after:-inset-x-2 after:-inset-y-2.5 hover:text-green-500"
          >
            Ver completo →
          </Link>
        )}
        {messages.length === 0 && (
          <Link
            href="/chat"
            // Capture runs before the top loading bar's own click listener.
            onClickCapture={handleOpenChatClick}
            aria-label="Abrir conversa com o Broto"
            className="relative ml-auto text-green-200 transition-colors after:absolute after:top-1/2 after:left-1/2 after:size-10 after:-translate-1/2 hover:text-green-500"
          >
            <ArrowBendUpRightIcon size={16} aria-hidden />
          </Link>
        )}
      </Row>

      {!isAuthenticated ? (
        <>
          <Text
            as="p"
            type={Text.Type.BodyFour}
            className="font-maitree text-pretty text-green-600"
          >
            Tire dúvidas sobre receitas, ingredientes e a vida vegana e
            vegetariana.
          </Text>
          <button
            type="button"
            onClick={() => setIsLoginOpen(true)}
            className="flex min-h-10 items-center gap-x-2 rounded-xl bg-green-100/70 px-3 py-2 transition-colors hover:bg-green-100"
          >
            <LockSimpleIcon size={16} className="shrink-0 text-green-500" />
            <Text
              as="span"
              type={Text.Type.BodyFour}
              className="font-maitree text-green-500"
            >
              Faça login para usar o chat
            </Text>
          </button>
        </>
      ) : (
        <>
          {messages.length === 0 ? (
            <Text
              as="p"
              type={Text.Type.BodyFour}
              className="font-maitree text-pretty text-green-600"
            >
              Tire dúvidas sobre receitas, ingredientes e a vida vegana e
              vegetariana.
            </Text>
          ) : (
            <div className="hidden-scrollbar flex max-h-[300px] flex-col gap-y-2.5 overflow-y-auto overscroll-contain">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={clsx(
                    "font-maitree rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                    msg.role === "user"
                      ? "ml-6 self-end rounded-br-md bg-green-500 text-green-50"
                      : "mr-2 self-start rounded-bl-md bg-green-100/70 text-green-500",
                  )}
                >
                  <MarkdownRenderer content={msg.content} variant="compact" />
                </div>
              ))}

              {isPending && (
                <div className="mr-2 flex items-center gap-x-2 self-start rounded-2xl rounded-bl-md bg-green-100/70 px-3.5 py-2.5">
                  <CircleNotchIcon
                    size={14}
                    className="animate-spin text-green-500"
                  />
                  <Text
                    as="span"
                    type={Text.Type.BodyFour}
                    className="font-maitree text-green-600"
                  >
                    Pensando...
                  </Text>
                </div>
              )}
            </div>
          )}

          {hasRecipes && chatId > 0 && (
            <Link
              href={`/chat/${chatId}`}
              className="flex min-h-10 items-center gap-x-2 rounded-xl border border-green-100 px-3 py-2 transition-colors hover:bg-green-100/70"
            >
              <ChefHatIcon size={16} className="shrink-0 text-green-500" />
              <Text
                as="span"
                type={Text.Type.BodyFour}
                className="font-maitree text-green-500"
              >
                Ver receitas →
              </Text>
            </Link>
          )}

          <Row className="w-full items-center gap-x-2">
            <div className="flex h-10 w-full min-w-0 items-center rounded-full border border-green-200/40 bg-green-50 px-4 transition-colors focus-within:border-green-200">
              <input
                name="chat"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isAtLimit ? "Limite atingido" : "Pergunte algo..."}
                disabled={isPending || isAtLimit}
                className="font-maitree w-full min-w-0 bg-transparent text-sm text-green-500 placeholder:text-green-600 focus:outline-none disabled:opacity-50"
              />
            </div>
            <button
              type="button"
              aria-label="Enviar pergunta"
              onClick={handleSend}
              disabled={!input.trim() || isPending || isAtLimit}
              className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-green-500 text-green-50 transition-[scale,background-color] hover:bg-green-200 active:scale-[0.96] disabled:pointer-events-none disabled:bg-green-100 disabled:text-green-500/50"
            >
              {isPending ? (
                <CircleNotchIcon size={16} className="animate-spin" />
              ) : (
                <PaperPlaneRightIcon size={16} aria-hidden />
              )}
            </button>
          </Row>

          {usageStats && (
            <Text
              as="p"
              type={Text.Type.BodyFive}
              className="font-maitree text-green-600 tabular-nums"
            >
              {isAtLimit
                ? "Limite de mensagens atingido."
                : `${usageStats.remaining} mensagens restantes`}
            </Text>
          )}
        </>
      )}
      <QuickLoginModal
        isOpen={isLoginOpen}
        className="z-[2800]"
        description="Seus dados continuam aqui. Entre e continue sua conversa."
        onClose={() => setIsLoginOpen(false)}
        onAuthenticated={() => setIsLoginOpen(false)}
      />
      {loginDialog}
    </Col>
  );
}
