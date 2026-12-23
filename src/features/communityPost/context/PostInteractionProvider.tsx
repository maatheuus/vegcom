"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  PostInteractionContext,
  type CommentInputHandle,
  type ReplyTarget,
} from "./PostInteractionContext";

interface Props {
  children: ReactNode;
  defaultOpen?: boolean;
}

export function PostInteractionProvider({
  children,
  defaultOpen = false,
}: Props) {
  const [isCommentOpen, setIsCommentOpen] = useState(defaultOpen);
  const commentInputRef = useRef<CommentInputHandle>(null);
  const [replyTarget, setReplyTarget] = useState<ReplyTarget | null>(null);

  const handleReplyTo = (target: ReplyTarget) => {
    setReplyTarget(target);
    setIsCommentOpen(true);
    setTimeout(() => {
      commentInputRef.current?.focus();
      commentInputRef.current?.insertMention(target.username);
    }, 50);
  };

  const clearReplyTarget = () => setReplyTarget(null);

  return (
    <PostInteractionContext.Provider
      value={{
        isCommentOpen,
        setIsCommentOpen,
        commentInputRef,
        replyTarget,
        clearReplyTarget,
        handleReplyTo,
      }}
    >
      {children}
    </PostInteractionContext.Provider>
  );
}
