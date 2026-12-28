"use client";

import QuickLoginDialog from "@/features/auth/components/Login/QuickLoginDialog";
import { getAccessToken } from "@/shared/api/axios/axiosInstance";
import { toast } from "@/shared/hooks/use-toast";
import { cn } from "@/shared/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { Heart, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { directoryApi } from "../api/directoryApi";
import {
  directoryKeys,
  useSavedDirectory,
  useToggleSaved,
} from "../api/queries/getDirectoryApiClient";
import type { DirectoryItem } from "../types";

const iconClassName =
  "col-start-1 row-start-1 size-4 transition-[opacity,scale,filter] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none";
const hiddenIconClassName = "scale-25 opacity-0 blur-[4px]";

/** Heart that keeps a place or an event in the account's favorites. */
export function SaveButton({
  className,
  ...target
}: DirectoryItem & { className?: string }) {
  const { kind, item } = target;
  const queryClient = useQueryClient();
  const { data: saved, isLoading } = useSavedDirectory();
  const { mutate: toggleSaved, isPending } = useToggleSaved();
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isResuming, setIsResuming] = useState(false);

  // Pending and rejected items are not public yet.
  if (item.status === "pending" || item.status === "rejected") return null;

  const isSaved = saved?.[kind].some(({ id }) => id === item.id) ?? false;
  const isBusy = isPending || isResuming;
  const label = kind === "places" ? "local" : "evento";

  const showError = (action: "salvar" | "remover") =>
    toast({
      variant: "error",
      title: `Não foi possível ${action} este ${label}`,
      description: "Tente novamente em instantes.",
    });

  const handleClick = () => {
    if (isBusy) return;
    if (!getAccessToken()) {
      setIsLoginOpen(true);
      return;
    }
    toggleSaved(target, {
      onError: () => showError(isSaved ? "remover" : "salvar"),
    });
  };

  // The endpoint toggles, so saving something this account already keeps
  // would remove it: read the account's list first.
  const handleLoggedIn = async () => {
    setIsLoginOpen(false);
    setIsResuming(true);
    try {
      const current = await queryClient.fetchQuery({
        queryKey: directoryKeys.saved,
        queryFn: () => directoryApi.getSaved(),
        staleTime: 0,
      });
      if (!current[kind].some(({ id }) => id === item.id)) {
        toggleSaved(target, { onError: () => showError("salvar") });
      }
    } catch {
      showError("salvar");
    } finally {
      setIsResuming(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={isLoading}
        aria-busy={isBusy}
        aria-pressed={isSaved}
        aria-label={`Salvar ${label} nos favoritos`}
        className={cn(
          "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-green-200 bg-white text-green-500 transition-[background-color,scale] duration-150 hover:bg-green-100 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.96]",
          className,
        )}
      >
        <span className="grid place-items-center" aria-hidden>
          <Heart
            className={cn(
              iconClassName,
              isSaved && "fill-current",
              isBusy && hiddenIconClassName,
            )}
          />
          <span className={cn(iconClassName, !isBusy && hiddenIconClassName)}>
            <LoaderCircle className="size-4 animate-spin" />
          </span>
        </span>
      </button>
      <QuickLoginDialog
        open={isLoginOpen}
        onOpenChange={setIsLoginOpen}
        title={`Entre para salvar este ${label}`}
        onSuccess={handleLoggedIn}
      />
    </>
  );
}
