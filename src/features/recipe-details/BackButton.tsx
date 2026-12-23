"use client";

import { useNavigationHistory } from "@/shared/providers/NavigationHistoryProvider";
import Button from "@/shared/ui/Button";
import { CaretLeftIcon } from "@phosphor-icons/react";

export default function BackButton({
  fallback = "/recipes",
}: {
  fallback?: string;
}) {
  const { goBack } = useNavigationHistory();

  return (
    <Button
      variant="text"
      onClick={() => goBack(fallback)}
      className="w-fit gap-x-2 pl-0 hover:bg-transparent hover:text-green-700"
    >
      <CaretLeftIcon size={20} />
      Voltar
    </Button>
  );
}
