"use client";

import AccountLayout from "@/features/account/components/AccountLayout";
import FavoritesTabs from "@/features/account/components/FavoritesTabs";
import Header from "@/features/account/components/Header";
import Loading from "@/shared/components/ui/Loadings/Loading";
import { PlusCircleIcon } from "@phosphor-icons/react";
import { Suspense } from "react";

export default function Page() {
  return (
    <AccountLayout>
      <Header
        title="Favoritos"
        subTitle="Receitas, lugares, eventos e posts que você salvou"
        hideMobileActions
        actions={[
          {
            text: "Nova Receita",
            icon: <PlusCircleIcon className="!size-4" />,
            href: "/new-recipe",
          },
        ]}
      />

      <Suspense fallback={<Loading size={24} color="green-500" />}>
        <FavoritesTabs />
      </Suspense>
    </AccountLayout>
  );
}
