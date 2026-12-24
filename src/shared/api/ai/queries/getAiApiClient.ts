import { chatKeys } from "@/features/chat/api/queries/getChatApiClient";
import type { Metadata } from "@/features/chat/api/types";
import {
  type QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { getAccessToken } from "../../axios/axiosInstance";
import { aiApi } from "../ai";

function invalidateAfterResponse(
  queryClient: QueryClient,
  data: Metadata | undefined,
) {
  const chatId = data?.chatId;
  if (chatId) {
    queryClient.invalidateQueries({
      queryKey: chatKeys.detail(chatId),
    });

    queryClient.invalidateQueries({
      queryKey: chatKeys.lists(),
    });
  }

  queryClient.invalidateQueries({
    queryKey: ["usage-stats"],
  });
}

export const useGenerateResponse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: aiApi.generateResponse,
    onSuccess: (data) => invalidateAfterResponse(queryClient, data),
    onError: (error) => {
      console.error("Erro ao gerar resposta:", error);
    },
  });
};

export const useGenerateResponseStream = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: aiApi.generateResponseStream,
    onSuccess: (data) => invalidateAfterResponse(queryClient, data),
    onError: (error) => {
      console.error("Erro ao gerar resposta:", error);
    },
  });
};

export const useGetUsageStats = () => {
  return useQuery({
    queryKey: ["usage-stats"],
    queryFn: aiApi.getUsageStats,
    enabled: !!getAccessToken(),
    staleTime: 1000 * 60 * 5,
  });
};
