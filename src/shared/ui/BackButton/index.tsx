"use client";

import { useNavigationHistory } from "@/shared/providers/NavigationHistoryProvider";
import { ArrowLeftIcon } from "@phosphor-icons/react";

export default function BackButton({ fallback = "/" }: { fallback?: string }) {
  const { goBack } = useNavigationHistory();

  return (
    <button
      type="button"
      onClick={() => goBack(fallback)}
      aria-label="Voltar"
      title="Voltar"
      className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-green-200 bg-white/60 text-green-500 transition-colors hover:bg-green-100 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none"
    >
      <ArrowLeftIcon size={18} weight="bold" />
    </button>
  );
}
