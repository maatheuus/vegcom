"use client";

import { chatKeys } from "@/features/chat/api/queries/getChatApiClient";
import type {
  GetChatByIdResponse,
  LastMessage,
} from "@/features/chat/api/types";
import ChatWindow from "@/features/chat/components/chat";
import {
  useGenerateResponseStream,
  useGetUsageStats,
} from "@/shared/api/ai/queries/getAiApiClient";
import Col from "@/shared/ui/Layout/Helpers/Col";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function Page() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const [isNavigating, setIsNavigating] = useState(false);
  const [messages, setMessages] = useState<LastMessage[]>([]);
  const [streamingContent, setStreamingContent] = useState("");

  const { mutateAsync: generateResponse, isPending } =
    useGenerateResponseStream();
  const { data: usageStats } = useGetUsageStats();

  const promptParam = searchParams.get("prompt");
  const defaultMessage = promptParam ? decodeURIComponent(promptParam) : "";

  const handleSendMessage = async (content: string) => {
    if (usageStats && usageStats.remaining === 0) return;
    setMessages([
      {
        id: -2,
        chatId: 0,
        role: "user",
        content,
        isRead: true,
        metadata: null,
        createdAt: new Date().toISOString(),
      },
    ]);

    try {
      const metadata = await generateResponse({
        query: content,
        onDelta: (text) => setStreamingContent((current) => current + text),
      });

      if (metadata && metadata.chatId) {
        setIsNavigating(true);

        const newChatId = metadata.chatId;

        const optimisticChat: GetChatByIdResponse = {
          success: true,
          data: {
            id: newChatId,
            userId: 1,
            title: metadata.chatTitle || "Nova Conversa",
            topic: metadata.chatTitle || "Nova Conversa",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            messages: [
              {
                id: -2,
                chatId: newChatId,
                role: "user",
                content,
                isRead: true,
                metadata: null,
                createdAt: new Date().toISOString(),
              },
              {
                id: metadata.messageId ?? -1,
                chatId: newChatId,
                role: "assistant",
                content: metadata.messageContent,
                isRead: true,
                metadata: metadata,
                createdAt: new Date().toISOString(),
              },
            ],
          },
        };

        queryClient.setQueryData(chatKeys.detail(newChatId), optimisticChat);

        router.push(`/chat/${newChatId}`);
      }
    } catch (error) {
      console.error("Erro ao criar chat:", error);
      setIsNavigating(false);
      setMessages([]);
      setStreamingContent("");
    }
  };

  return (
    <Col className="h-full w-full justify-end overflow-hidden">
      <ChatWindow
        messages={messages}
        isGenerating={isPending || isNavigating}
        streamingContent={streamingContent}
        onSendMessage={handleSendMessage}
        defaultMessage={defaultMessage}
        usageStats={usageStats}
      />
    </Col>
  );
}
