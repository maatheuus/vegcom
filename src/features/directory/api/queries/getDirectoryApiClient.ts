import { getAccessToken } from "@/shared/api/axios/axiosInstance";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type {
  CreateDirectoryEventPayload,
  CreatePlacePayload,
  CreatePlaceReportFollowUpPayload,
  CreatePlaceReportPayload,
  DirectoryItem,
  SavedDirectory,
  UpdateDirectoryEventPayload,
} from "../../types";
import { directoryApi, type GetEventsParams } from "../directoryApi";

export const directoryKeys = {
  all: ["directory"] as const,
  places: ["directory", "places"] as const,
  events: ["directory", "events"] as const,
  saved: ["directory", "saved"] as const,
};

export const usePlaces = () => {
  return useQuery({
    queryKey: directoryKeys.places,
    queryFn: () => directoryApi.getPlaces(),
    staleTime: 60_000,
  });
};

export const useCreatePlace = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePlacePayload) =>
      directoryApi.createPlace(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: directoryKeys.places });
    },
  });
};

export const useDeletePlace = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: directoryApi.deletePlace,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: directoryKeys.places });
    },
  });
};

export const useReportPlace = () => {
  return useMutation({
    mutationFn: (payload: CreatePlaceReportPayload) =>
      directoryApi.reportPlace(payload),
  });
};

export const usePlaceReportFollowUp = () => {
  return useMutation({
    mutationFn: (payload: CreatePlaceReportFollowUpPayload) =>
      directoryApi.followUpOnPlaceReport(payload),
  });
};

export const useEvents = (
  params: Required<GetEventsParams>,
  options?: { enabled?: boolean },
) => {
  return useQuery({
    queryKey: [...directoryKeys.events, params],
    queryFn: () => directoryApi.getEvents(params),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    enabled: options?.enabled ?? true,
  });
};

/** Every event of a period, 50 at a time (the API's largest page). */
export const useAllEvents = (
  period: NonNullable<GetEventsParams["period"]>,
  options?: { enabled?: boolean },
) => {
  return useInfiniteQuery({
    queryKey: [...directoryKeys.events, "all", period],
    queryFn: ({ pageParam }) =>
      directoryApi.getEvents({ page: pageParam, limit: 50, period }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pagination.page < lastPage.pagination.totalPages
        ? lastPage.pagination.page + 1
        : undefined,
    staleTime: 60_000,
    enabled: options?.enabled ?? true,
  });
};

export const useCreateEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateDirectoryEventPayload) =>
      directoryApi.createEvent(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: directoryKeys.events });
    },
  });
};

export const useUpdateEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      eventId,
      payload,
    }: {
      eventId: number;
      payload: UpdateDirectoryEventPayload;
    }) => directoryApi.updateEvent(eventId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: directoryKeys.events });
    },
  });
};

export const useDeleteEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: directoryApi.deleteEvent,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: directoryKeys.events });
    },
  });
};

export const useSavedDirectory = () => {
  return useQuery({
    queryKey: directoryKeys.saved,
    queryFn: () => directoryApi.getSaved(),
    enabled: !!getAccessToken(),
    staleTime: 60_000,
  });
};

const toggleItem = <T extends { id: number }>(items: T[], item: T) =>
  items.some(({ id }) => id === item.id)
    ? items.filter(({ id }) => id !== item.id)
    : [item, ...items];

export const useToggleSaved = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ kind, item }: DirectoryItem) =>
      kind === "places"
        ? directoryApi.toggleSavedPlace(item.id)
        : directoryApi.toggleSavedEvent(item.id),
    onMutate: async ({ kind, item }) => {
      await queryClient.cancelQueries({ queryKey: directoryKeys.saved });
      const previous = queryClient.getQueryData<SavedDirectory>(
        directoryKeys.saved,
      );

      if (previous) {
        queryClient.setQueryData<SavedDirectory>(
          directoryKeys.saved,
          kind === "places"
            ? { ...previous, places: toggleItem(previous.places, item) }
            : { ...previous, events: toggleItem(previous.events, item) },
        );
      }

      return { previous };
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(directoryKeys.saved, context?.previous);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: directoryKeys.saved }),
  });
};
