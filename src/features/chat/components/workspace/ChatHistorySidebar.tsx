"use client";

import { useGetChats } from "@/features/chat/api/queries/getChatApiClient";
import { BrotoCustomIcon } from "@icons";
import DeleteChatModal from "@/features/chat/components/historyChats/modals/DeleteChat";
import RenameChatModal from "@/features/chat/components/historyChats/modals/RenameChat";
import useDebounce from "@/shared/hooks/useDebounce";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/DropdownMenu";
import { Input } from "@/shared/ui/Input";
import Col from "@/shared/ui/Layout/Helpers/Col";
import Text from "@/shared/ui/Text";
import {
  DotsThreeIcon,
  PencilSimpleIcon,
  PlusCircleIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import clsx from "clsx";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";

interface ChatHistorySidebarProps {
  onClose?: () => void;
}

export default function ChatHistorySidebar({
  onClose,
}: ChatHistorySidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: chatsData } = useGetChats();

  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 500);

  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [chatIdToRename, setChatIdToRename] = useState<string | null>(null);
  const [chatIdToDelete, setChatIdToDelete] = useState<string | null>(null);
  const [menuChatId, setMenuChatId] = useState<string | null>(null);

  const activeChatId = pathname.startsWith("/chat/")
    ? pathname.split("/")[2]
    : null;

  const allChats = Array.isArray(chatsData?.data) ? chatsData.data : [];

  const visibleChats = useMemo(() => {
    return [...allChats]
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )
      .filter(
        (c) =>
          !debouncedQuery ||
          c.title?.toLowerCase().includes(debouncedQuery.toLowerCase()),
      );
  }, [allChats, debouncedQuery]);

  const chatToRename = visibleChats.find(
    (c) => c.id.toString() === chatIdToRename,
  );

  const chatToDelete = visibleChats.find(
    (c) => c.id.toString() === chatIdToDelete,
  );

  const openChat = (id: string) => {
    router.push(`/chat/${id}`);
    onClose?.();
  };

  return (
    <>
      <Col className="h-full min-h-0">
        {/* Header */}
        <div className="border-b border-green-100 px-3 pt-4 pb-3">
          <Text
            type={Text.Type.BodyThree}
            weight={Text.Weight.SemiBold}
            className="font-lora mb-3 text-green-500"
          >
            Histórico
          </Text>

          <button
            onClick={() => {
              router.push("/chat");
              onClose?.();
            }}
            className="group flex w-full cursor-pointer items-center gap-2 rounded-md border border-green-500 bg-transparent px-3 py-2 text-green-500 transition-colors duration-300 hover:bg-green-500 hover:text-green-50"
          >
            <PlusCircleIcon
              size={16}
              className="text-green-200 transition-colors group-hover:text-green-50"
            />
            <Text type={Text.Type.BodyFour} className="font-lora">
              Nova conversa
            </Text>
          </button>
        </div>

        {/* Search */}
        <div className="px-3 py-3">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={!allChats.length}
            placeholder="Buscar conversas..."
            className="font-lora w-full rounded-md border border-green-500 px-3 py-1.5 text-sm text-green-500 placeholder:text-green-500 focus:border-green-500 focus:ring-0 focus:outline-none"
          />
        </div>

        {/* Chat list */}
        <div className="style-scrollbar min-h-0 flex-1 overflow-y-auto px-2 pb-4">
          {visibleChats.length === 0 ? (
            <div className="mt-6 space-y-2 px-2 text-center">
              <div className="mx-auto w-fit rounded-full bg-green-500 p-2">
                <BrotoCustomIcon
                  size={24}
                  className="text-green-50 opacity-90"
                />
              </div>
              <Text
                type={Text.Type.BodyFour}
                weight={Text.Weight.SemiBold}
                className="font-lora text-green-200 italic"
              >
                Nenhuma conversa ainda
              </Text>
            </div>
          ) : (
            <div className="space-y-0.5">
              {visibleChats.map((chat) => {
                const chatId = chat.id.toString();
                const isActive = activeChatId === chatId;
                const isMenuOpen = menuChatId === chatId;
                const title =
                  chat.title === "null" || chat.title === undefined
                    ? "Nova conversa"
                    : chat.title;
                return (
                  <div
                    key={chat.id}
                    className={clsx(
                      "group flex items-center gap-1 rounded-lg border pr-1 transition-colors duration-150",
                      isActive
                        ? "border-green-200 bg-green-100"
                        : isMenuOpen
                          ? "border-transparent bg-green-100"
                          : "border-transparent hover:bg-green-100/60",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => openChat(chatId)}
                      className="min-w-0 flex-1 cursor-pointer rounded-lg py-2 pl-2.5 text-left focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none"
                    >
                      <Text
                        type={Text.Type.BodyThree}
                        weight={Text.Weight.SemiBold}
                        className="font-maitree truncate font-semibold text-green-500"
                      >
                        {title}
                      </Text>
                    </button>

                    {/* modal={false}: evita conflito de pointer-events com os Dialogs de renomear/excluir. */}
                    <DropdownMenu
                      modal={false}
                      open={isMenuOpen}
                      onOpenChange={(open) =>
                        setMenuChatId(open ? chatId : null)
                      }
                    >
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          aria-label={`Opções da conversa ${title}`}
                          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-green-500 transition-colors hover:bg-green-200/15 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none data-[state=open]:bg-green-200/20 data-[state=open]:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                        >
                          <DotsThreeIcon size={20} weight="bold" />
                        </button>
                      </DropdownMenuTrigger>
                      {/* z-[100]: a gaveta mobile do histórico fica em z-[99]. */}
                      <DropdownMenuContent
                        align="end"
                        className="z-[100] w-44 border-green-500 bg-green-500 text-green-50"
                      >
                        <DropdownMenuItem
                          onSelect={() => {
                            setChatIdToRename(chatId);
                            setIsRenameModalOpen(true);
                          }}
                          className="font-lora gap-x-3 py-2.5 focus:!bg-green-200/80 focus:!text-green-50"
                        >
                          <PencilSimpleIcon size={16} />
                          Renomear
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() => {
                            setChatIdToDelete(chatId);
                            setIsDeleteModalOpen(true);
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
              })}
            </div>
          )}
        </div>
      </Col>

      <RenameChatModal
        chatName={chatToRename?.title}
        chatIdToRename={chatIdToRename}
        isRenameModalOpen={isRenameModalOpen}
        handleIsRenameModalOpen={setIsRenameModalOpen}
      />

      <DeleteChatModal
        chatName={chatToDelete?.title}
        chatIdToDelete={chatIdToDelete}
        isDeleteModalOpen={isDeleteModalOpen}
        handleIsDeleteModalOpen={setIsDeleteModalOpen}
      />
    </>
  );
}
