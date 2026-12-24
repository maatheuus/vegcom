import { getUserDetails } from "@/features/userProfile/api/userApi";
import { UserProfileHeader } from "@/features/userProfile/components/UserProfileHeader";
import UserProfileTabsClient from "@/features/userProfile/components/UserProfileTabsClient";
import { ApiError } from "@/shared/api/axios/serverFetch";
import BackButton from "@/shared/ui/BackButton";
import Layout from "@/shared/ui/Layout/";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}

// Only community post paths are accepted, so Voltar never links to an arbitrary URL.
const POST_PATH = /^\/community\/\d+\/[^/?#]+$/;

export default async function Page({ params, searchParams }: Props) {
  const { id } = await params;
  const { from } = await searchParams;
  const response = await getUserDetails(Number(id)).catch((error) => {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  });

  if (!response?.data) notFound();

  const user = response.data;

  return (
    <Layout.Default className="style-scrollbar">
      <div className="body__container-lg--no-padding flex w-full min-w-0 flex-col gap-y-5 py-0">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-y-5 pb-6">
          <BackButton fallback={from && POST_PATH.test(from) ? from : "/"} />
          <UserProfileHeader user={user} />
          <UserProfileTabsClient user={user} />
        </div>
      </div>
    </Layout.Default>
  );
}
