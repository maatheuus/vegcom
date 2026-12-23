import { getPostById } from "@/features/community";
import { getUserDetails } from "@/features/userProfile/api/userApi";
import { UserProfileHeader } from "@/features/userProfile/components/UserProfileHeader";
import UserProfileTabsClient from "@/features/userProfile/components/UserProfileTabsClient";
import { ApiError } from "@/shared/api/axios/serverFetch";
import Breadcrumb, { type BreadcrumbItem } from "@/shared/ui/Breadcrumb";
import Layout from "@/shared/ui/Layout/";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}

// Only community post paths are accepted, so the crumb never links to an arbitrary URL.
const POST_PATH = /^\/community\/(\d+)\/[^/?#]+$/;

async function getOriginCrumb(from?: string): Promise<BreadcrumbItem | null> {
  const postId = from?.match(POST_PATH)?.[1];
  if (!from || !postId) return null;

  const post = await getPostById(postId).catch(() => null);
  return post ? { label: post.postTitle, href: from } : null;
}

export default async function Page({ params, searchParams }: Props) {
  const { id } = await params;
  const { from } = await searchParams;
  const response = await getUserDetails(Number(id)).catch((error) => {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  });

  if (!response?.data) notFound();

  const user = response.data;
  const originCrumb = await getOriginCrumb(from);

  return (
    <Layout.Default className="style-scrollbar">
      <div className="body__container-lg--no-padding flex w-full min-w-0 flex-col gap-y-5 py-0">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-y-5 pb-6">
          <Breadcrumb
            items={[
              { label: "Comunidade", href: "/" },
              ...(originCrumb ? [originCrumb] : []),
              { label: user.name },
            ]}
          />
          <UserProfileHeader user={user} />
          <UserProfileTabsClient user={user} />
        </div>
      </div>
    </Layout.Default>
  );
}
