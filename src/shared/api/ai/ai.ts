import type { Metadata } from "@/features/chat/api/types";
import { api, getAccessToken } from "../axios/axiosInstance";

export interface GenerateParams {
  query: string;
  chatId?: number;
  isRegeneration?: boolean;
}

export interface GenerateStreamParams extends GenerateParams {
  onDelta: (text: string) => void;
}

export interface UsageStats {
  used: number;
  limit: number;
  remaining: number;
  isPremium: boolean;
  resetDate: Date;
}

const aiApi = {
  generateResponse: async ({
    query,
    chatId,
    isRegeneration,
  }: GenerateParams): Promise<Metadata> => {
    const res = await api.post("/ai/generate", {
      query,
      ...(chatId ? { chatId } : {}),
      ...(isRegeneration ? { isRegeneration } : {}),
    });
    return res.data;
  },

  /**
   * Same as generateResponse, but reads the answer as Server-Sent Events so the
   * text can be shown while it is generated. Uses fetch because axios can't
   * read a streamed body in the browser.
   */
  generateResponseStream: async ({
    query,
    chatId,
    isRegeneration,
    onDelta,
  }: GenerateStreamParams): Promise<Metadata> => {
    const token = getAccessToken();
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/ai/generate/stream`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          query,
          ...(chatId ? { chatId } : {}),
          ...(isRegeneration ? { isRegeneration } : {}),
        }),
      },
    );

    if (!res.ok || !res.body) {
      const data = await res.json().catch(() => null);
      throw { status: res.status, message: data?.message, code: data?.code };
    }

    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += value;

      const events = buffer.split("\n\n");
      buffer = events.pop() ?? "";

      for (const event of events) {
        const type = event.match(/^event: (.+)$/m)?.[1];
        const data = event.match(/^data: (.+)$/m)?.[1];
        if (!type || !data) continue;

        const payload = JSON.parse(data);
        if (type === "delta") onDelta(payload.text);
        if (type === "done") return payload as Metadata;
        if (type === "error") throw { message: payload.message };
      }
    }

    throw { message: "A conexão com a IA foi interrompida." };
  },

  getUsageStats: async (): Promise<UsageStats> => {
    const { data } = await api.get<UsageStats>("/ai/usage");
    return data;
  },
};

export { aiApi };
