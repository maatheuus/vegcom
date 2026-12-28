"use client";

import { authApi } from "@/features/auth/api/authApi";
import { getInitials } from "@/features/account/components/utils";
import {
  authKeys,
  useGetUser,
} from "@/features/auth/api/queries/getAuthApiClient";
import QuickLoginDialog from "@/features/auth/components/Login/QuickLoginDialog";
import { getAccessToken } from "@/shared/api/axios/axiosInstance";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { ImageIcon, UserIcon, XIcon } from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import clsx from "clsx";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import PostComposerSkeleton from "../../CommunityLayout/PostComposerSkeleton";
import { OPEN_COMPOSER_EVENT } from "./openComposer";

const loadPostComposer = () => import("./index");

const PostComposer = dynamic(loadPostComposer, {
  ssr: false,
  loading: () => <PostComposerSkeleton />,
});

const MobilePostComposer = dynamic(() => import("./MobileComposer"), {
  ssr: false,
  loading: () => null,
});

type OpenComposer = "inline" | "drawer" | null;

const COLLAPSIBLE =
  "grid transition-[grid-template-rows,opacity] ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none";
const EXPANDED = "grid-rows-[1fr] opacity-100 duration-300";
const COLLAPSED = "grid-rows-[0fr] opacity-0 duration-200";
const COLLAPSIBLE_CONTENT =
  "min-h-0 min-w-0 overflow-clip [overflow-clip-margin:4px]";

export default function CreatePost() {
  const [openComposer, setOpenComposer] = useState<OpenComposer>(null);
  const [hasOpenedInline, setHasOpenedInline] = useState(false);
  const [hasOpenedDrawer, setHasOpenedDrawer] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [imagePickerRequest, setImagePickerRequest] = useState(0);
  const [isPublishing, setIsPublishing] = useState(false);
  const { data: user } = useGetUser();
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

  const handleOpen = ({ withImages = false } = {}) => {
    setImagePickerRequest((current) => (withImages ? current + 1 : 0));
    if (getAccessToken()) showComposer();
    else setLoginOpen(true);
  };

  // O botão de criar vive no menu, fora desta árvore: chega por evento na home
  // ou por ?compose=1 quando a pessoa vem de outra página.
  useEffect(() => {
    const openFromMenu = () => {
      handleOpen();
      if (window.matchMedia("(min-width: 768px)").matches) {
        document
          .getElementById("post-composer")
          ?.scrollIntoView({ block: "center" });
      }
    };

    const url = new URL(window.location.href);
    if (url.searchParams.has("compose")) {
      url.searchParams.delete("compose");
      window.history.replaceState(null, "", url);
      openFromMenu();
    }

    window.addEventListener(OPEN_COMPOSER_EVENT, openFromMenu);
    return () => window.removeEventListener(OPEN_COMPOSER_EVENT, openFromMenu);
  });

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
    <div
      id="post-composer"
      className="shrink-0 max-md:-order-1 md:pt-4 md:pr-2"
    >
      <div
        className={clsx(COLLAPSIBLE, isInlineOpen ? COLLAPSED : EXPANDED)}
        inert={isInlineOpen}
      >
        <div className={COLLAPSIBLE_CONTENT}>
          <div className="flex items-center gap-1 max-md:hidden">
            <button
              ref={triggerRef}
              type="button"
              onClick={() => handleOpen()}
              onPointerEnter={loadPostComposer}
              onFocus={loadPostComposer}
              className="group font-maitree flex min-h-12 w-0 flex-1 cursor-pointer items-center gap-3 rounded-[20px] text-left text-green-500"
            >
              <Avatar className="size-11 bg-green-100" aria-hidden>
                <AvatarImage src={user?.informations?.avatarUrl} alt="" />
                <AvatarFallback className="text-green-500">
                  {user?.name ? getInitials(user.name) : <UserIcon size={20} />}
                </AvatarFallback>
              </Avatar>
              <span className="flex h-11 w-0 flex-1 items-center rounded-full border border-green-100 bg-white px-5 text-green-500/70 transition-colors group-hover:border-green-500/40">
                Compartilhe algo com a comunidade
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleOpen({ withImages: true })}
              onPointerEnter={loadPostComposer}
              onFocus={loadPostComposer}
              aria-label="Publicar com foto"
              title="Publicar com foto"
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-green-500 transition-[scale,background-color] hover:bg-green-100 active:scale-[0.96]"
            >
              <ImageIcon size={24} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      {/* Fica montado ao fechar para não perder o que já foi escrito. */}
      {hasOpenedInline && (
        <div
          className={clsx(
            COLLAPSIBLE,
            "starting:grid-rows-[0fr] starting:opacity-0",
            isInlineOpen ? EXPANDED : COLLAPSED,
          )}
          inert={!isInlineOpen}
        >
          <div className={clsx("relative", COLLAPSIBLE_CONTENT)}>
            <PostComposer
              autoFocus={isInlineOpen}
              imagePickerRequest={imagePickerRequest}
              onPendingChange={setIsPublishing}
              className="rounded-[20px] border border-green-500 bg-green-50 [&_input[type=text]]:pr-10"
            />
            <button
              type="button"
              onClick={handleCloseInline}
              disabled={isPublishing}
              aria-label="Fechar caixa de publicação"
              className="absolute top-2 right-2 flex size-10 cursor-pointer items-center justify-center rounded-full text-green-500 transition-[scale,background-color] hover:bg-green-100 active:scale-[0.96] disabled:pointer-events-none disabled:opacity-40"
            >
              <XIcon size={18} weight="bold" aria-hidden />
            </button>
          </div>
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
