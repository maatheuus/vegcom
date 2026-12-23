"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/DropdownMenu";
import Text from "@/shared/ui/Text";
import {
  ChatCircleIcon,
  DotsThreeIcon,
  PencilSimpleIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import type { GetChatsDataResponse } from "../../api/types";

interface Props {
  className?: string;
  chats: GetChatsDataResponse[];
  handleIsRenameModalOpen: (open: boolean) => void;
  handleIsDeleteModalOpen: (open: boolean) => void;
  setChatIdToRename: (id: string | null) => void;
  setChatIdToDelete: (id: string | null) => void;
}

export default function ChatsCard({
  className,
  chats,
  handleIsRenameModalOpen,
  handleIsDeleteModalOpen,
  setChatIdToRename,
  setChatIdToDelete,
}: Props) {
  const router = useRouter();

  return chats.map((chat) => {
    const chatId = chat.id.toString();
    const title = chat.title || "Nova conversa";

    return (
      <div
        key={chat.id}
        className={`group flex items-center gap-1 rounded-lg border border-green-100 bg-green-50 pr-2 transition-all hover:shadow-sm has-[[data-state=open]]:bg-green-100 ${className ?? ""}`}
      >
        <button
          type="button"
          onClick={() => router.push(`/chat/${chatId}`)}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg py-2 pl-3 text-left focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none"
        >
          <ChatCircleIcon size={16} className="shrink-0 text-green-200" />
          <div className="min-w-0 flex-1">
            <Text
              type={Text.Type.BodyFour}
              className="font-lora truncate font-medium text-green-500 italic"
            >
              {title}
            </Text>
            <Text
              type={Text.Type.BodyFive}
              className="font-maitree text-gray-500"
            >
              {format(chat.updatedAt, "dd/MM/yyyy HH:mm")}
            </Text>
          </div>
        </button>

        {/* modal={false}: evita conflito de pointer-events com os Dialogs de renomear/excluir. */}
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Opções da conversa ${title}`}
              className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-green-500 transition-colors hover:bg-green-200/15 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none data-[state=open]:bg-green-200/20 data-[state=open]:opacity-100 md:opacity-0 md:group-hover:opacity-100"
            >
              <DotsThreeIcon size={20} weight="bold" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="z-[100] w-44 border-green-500 bg-green-500 text-green-50"
          >
            <DropdownMenuItem
              onSelect={() => {
                setChatIdToRename(chatId);
                handleIsRenameModalOpen(true);
              }}
              className="font-lora gap-x-3 py-2.5 focus:!bg-green-200/80 focus:!text-green-50"
            >
              <PencilSimpleIcon size={16} />
              Renomear
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                setChatIdToDelete(chatId);
                handleIsDeleteModalOpen(true);
              }}
              className="font-lora gap-x-3 py-2.5 text-red-200 focus:!bg-red-500/80 focus:!text-green-50"
            >
              <TrashIcon size={16} />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  });
}
