"use client";

import Loading from "@/shared/components/ui/Loadings/Loading";
import Button from "@/shared/ui/Button";
import EmptyState from "@/shared/ui/EmptyState";
import { BookmarkIcon } from "@phosphor-icons/react";
import { useSavedPosts } from "../../../hooks/useSavedPosts";
import PostCard from "../Cards";

const EMPTY_CLASS =
  "min-h-[300px] rounded-2xl border border-dashed border-green-200 bg-green-50/50";

/** Community posts the user saved, for the account's favorites. */
export function SavedPostsList() {
  const { data: posts, isError, refetch } = useSavedPosts();

  if (isError) {
    return (
      <EmptyState
        className={EMPTY_CLASS}
        title="Não foi possível carregar seus posts salvos"
        action={<Button onClick={() => refetch()}>Tentar novamente</Button>}
      />
    );
  }

  if (!posts) return <Loading size={24} color="green-500" />;

  if (posts.length === 0) {
    return (
      <EmptyState
        className={EMPTY_CLASS}
        icon={<BookmarkIcon />}
        title="Nenhum post salvo"
        description='No menu de um post da comunidade, escolha "Salvar post" para guardar aqui.'
        action={<Button.Link href="/">Ver comunidade</Button.Link>}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {posts.map((post) =>
        post.postContent.postResources?.images?.length > 0 ? (
          <PostCard.Image key={post.id} data={post} />
        ) : (
          <PostCard.Default key={post.id} data={post} />
        ),
      )}
    </div>
  );
}
