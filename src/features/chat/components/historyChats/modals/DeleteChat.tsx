import { useDeleteChat } from "@/features/chat/api/queries/getChatApiClient";
import Button from "@/shared/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/ui/Dialog";
import { Input } from "@/shared/ui/Input";
import Text from "@/shared/ui/Text";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { usePathname, useRouter } from "next/navigation";
import { useState, type Dispatch, type SetStateAction } from "react";

interface DeleteChatModalProps {
  chatIdToDelete: string | null;
  chatName?: string;
  isDeleteModalOpen: boolean;
  handleIsDeleteModalOpen: Dispatch<SetStateAction<boolean>>;
}
export default function DeleteChatModal({
  chatIdToDelete,
  chatName,
  isDeleteModalOpen,
  handleIsDeleteModalOpen,
}: DeleteChatModalProps) {
  const [confirmText, setConfirmText] = useState("");
  const [copied, setCopied] = useState(false);
  const { mutate: deleteChat, isPending } = useDeleteChat();
  const router = useRouter();
  const pathname = usePathname();

  const handleChatDelete = (id: number) => {
    deleteChat(id, {
      onSuccess: () => {
        handleIsDeleteModalOpen(false);
        setConfirmText("");
        // The chat list refreshes through the query invalidation; only leave
        // the page when the deleted chat is the one open.
        if (pathname === `/chat/${id}`) router.replace("/chat");
      },
    });
  };

  const handleCopyName = async () => {
    if (!chatName) return;
    try {
      await navigator.clipboard.writeText(chatName);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setConfirmText(chatName);
    }
  };

  const isConfirmed =
    confirmText.trim().toLowerCase() === chatName?.trim().toLowerCase();

  return (
    <Dialog open={isDeleteModalOpen}>
      <DialogContent className="w-[calc(100vw-2rem)] rounded-md [&_button.close-button]:hidden">
        <DialogHeader>
          <DialogTitle className="font-maitree font-semibold">
            Essa ação não pode ser desfeita.
          </DialogTitle>
          <DialogDescription className="font-maitree font-semibold">
            Você tem certeza que deseja deletar esta conversa?
          </DialogDescription>
        </DialogHeader>

        <div className="py-2">
          <div className="mb-2 flex items-center justify-between gap-3">
            <Text
              type={Text.Type.BodyFour}
              className="font-maitree text-green-800"
            >
              Digite <span className="font-bold">{chatName}</span> para
              confirmar
            </Text>
            <button
              type="button"
              onClick={handleCopyName}
              aria-label={`Copiar "${chatName}"`}
              className="font-maitree flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-sm text-green-500 transition-colors hover:bg-green-100 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none"
            >
              {copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
              <span aria-live="polite">{copied ? "Copiado" : "Copiar"}</span>
            </button>
          </div>
          <Input
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            placeholder={chatName ?? "Nome da conversa"}
            className="font-maitree rounded-md border border-green-500 px-3 py-2 text-sm text-green-500 placeholder:text-green-500/90 focus:ring-0 focus:outline-none"
          />
        </div>

        <DialogFooter className="mt-2 gap-2 sm:gap-2">
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                handleIsDeleteModalOpen(false);
                setConfirmText("");
              }}
              className="font-maitree h-11 cursor-pointer border-gray-200 text-gray-600 hover:bg-gray-50 sm:h-9"
              type="button"
              variant="outline"
              disabled={isPending}
            >
              Cancelar
            </Button>
          </DialogTrigger>
          <DialogTrigger asChild>
            <Button
              onClick={() => handleChatDelete(Number(chatIdToDelete))}
              className="font-maitree h-11 cursor-pointer bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-400 sm:h-9"
              type="button"
              disabled={!isConfirmed || isPending}
            >
              {isPending ? "Deletando..." : "Deletar"}
            </Button>
          </DialogTrigger>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
