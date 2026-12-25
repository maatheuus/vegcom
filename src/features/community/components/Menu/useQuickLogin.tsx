"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { authApi } from "@/features/auth/api/authApi";
import { authKeys } from "@/features/auth/api/queries/getAuthApiClient";
import QuickLoginDialog from "@/features/auth/components/Login/QuickLoginDialog";
import { getAccessToken } from "@/shared/api/axios/axiosInstance";

/** Runs an action that needs an account, asking for login in place first. */
export function useQuickLogin() {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const pendingAction = useRef<() => void>(undefined);

  const requireLogin = (loginTitle: string, action: () => void) => {
    if (getAccessToken()) return action();

    pendingAction.current = action;
    setTitle(loginTitle);
    setIsOpen(true);
  };

  const handleSuccess = async () => {
    setIsOpen(false);
    await queryClient.fetchQuery({
      queryKey: authKeys.user,
      queryFn: authApi.getUser,
      staleTime: 0,
    });
    pendingAction.current?.();
  };

  return {
    requireLogin,
    loginDialog: (
      <QuickLoginDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={title}
        onSuccess={handleSuccess}
      />
    ),
  };
}
