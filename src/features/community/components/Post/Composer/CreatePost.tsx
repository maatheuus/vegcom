"use client";

import { authApi } from "@/features/auth/api/authApi";
import { authKeys } from "@/features/auth/api/queries/getAuthApiClient";
import QuickLoginDialog from "@/features/auth/components/Login/QuickLoginDialog";
import { getAccessToken } from "@/shared/api/axios/axiosInstance";
import { PencilSimpleIcon, XIcon } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import clsx from "clsx";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import PostComposerSkeleton from "../../CommunityLayout/PostComposerSkeleton";

const PostComposer = dynamic(() => import("./index"), {
  ssr: false,
  loading: () => <PostComposerSkeleton />,
});

const MobilePostComposer = dynamic(() => import("./MobileComposer"), {
  ssr: false,
  loading: () => null,
});

type OpenComposer = "inline" | "drawer" | null;

export default function CreatePost() {
  const [openComposer, setOpenComposer] = useState<OpenComposer>(null);
  const [hasOpenedInline, setHasOpenedInline] = useState(false);
  const [hasOpenedDrawer, setHasOpenedDrawer] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const queryClient = useQueryClient();

  const isInlineOpen = openComposer === "inline";

  useEffect(() => {
    const close = () => setOpenComposer(null);
    window.addEventListener("community:post-created", close);
    return () => window.removeEventListener("community:post-created", close);
  }, []);

  const showComposer = () => {
    if (window.matchMedia("(min-width: 768px)").matches) {
      setHasOpenedInline(true);
      setOpenComposer("inline");
    } else {
      setHasOpenedDrawer(true);
      setOpenComposer("drawer");
    }
  };

  const handleOpen = () => {
    if (getAccessToken()) showComposer();
    else setLoginOpen(true);
  };

  const handleLoginSuccess = () => {
    setLoginOpen(false);
    // O usuário fica em cache sem refetch; sem isto a página segue deslogada.
    queryClient.fetchQuery({
      queryKey: authKeys.user,
      queryFn: authApi.getUser,
      staleTime: 0,
    });
    showComposer();
  };

  const handleCloseInline = () => {
    setOpenComposer(null);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  return (
    <div id="post-composer" className="shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={handleOpen}
        className={clsx(
          "font-maitree flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-[20px] border border-green-500 bg-green-50 px-4 text-left text-green-500 hover:bg-green-100",
          isInlineOpen && "hidden",
        )}
      >
        <PencilSimpleIcon size={20} aria-hidden className="shrink-0" />
        <span className="w-0 flex-1 truncate">
          Compartilhe com a comunidade
        </span>
      </button>

      {/* Fica montado ao fechar para não perder o que já foi escrito. */}
      {hasOpenedInline && (
        <div className={clsx("relative", !isInlineOpen && "hidden")}>
          <PostComposer
            autoFocus={isInlineOpen}
            className="rounded-[20px] border border-green-500 bg-green-50 [&_input[type=text]]:pr-10"
          />
          <button
            type="button"
            onClick={handleCloseInline}
            aria-label="Fechar caixa de publicação"
            className="absolute top-2 right-2 flex size-10 cursor-pointer items-center justify-center rounded-full text-green-500 hover:bg-green-100"
          >
            <XIcon size={18} weight="bold" aria-hidden />
          </button>
        </div>
      )}

      {hasOpenedDrawer && (
        <MobilePostComposer
          open={openComposer === "drawer"}
          onOpenChange={(open) => setOpenComposer(open ? "drawer" : null)}
        />
      )}

      <QuickLoginDialog
        open={loginOpen}
        onOpenChange={setLoginOpen}
        title="Entre para publicar"
        onSuccess={handleLoginSuccess}
      />
    </div>
  );
}
