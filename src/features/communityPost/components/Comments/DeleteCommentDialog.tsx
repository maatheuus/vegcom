"use client";

import { deleteComment } from "@/features/community/api/communityApi";
import Button from "@/shared/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/Dialog";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface DeleteCommentDialogProps {
  commentId: number | string;
  repliesCount: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function DeleteCommentDialog({
  commentId,
  repliesCount,
  open,
  onOpenChange,
}: DeleteCommentDialogProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPending, setIsPending] = useState(false);

  const handleDelete = async () => {
    setIsPending(true);
    try {
      await deleteComment(commentId);
      queryClient.invalidateQueries({ queryKey: ["community-posts"] });
      router.refresh();
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to delete comment", error);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-2rem)] rounded-md [&_button.close-button]:hidden">
        <DialogHeader>
          <DialogTitle className="font-maitree font-semibold">
            Essa ação não pode ser desfeita.
          </DialogTitle>
          <DialogDescription className="font-maitree font-semibold">
            {repliesCount > 0
              ? `Você tem certeza que deseja apagar este comentário? As ${repliesCount} respostas dele também serão apagadas.`
              : "Você tem certeza que deseja apagar este comentário?"}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            onClick={() => onOpenChange(false)}
            className="font-maitree cursor-pointer"
            type="button"
            variant="secondary"
            disabled={isPending}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleDelete}
            className="font-maitree cursor-pointer border border-transparent transition-colors duration-200 hover:border-green-500"
            type="button"
            variant="text"
            disabled={isPending}
          >
            {isPending ? "Apagando..." : "Apagar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
