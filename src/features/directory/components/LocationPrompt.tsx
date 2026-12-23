"use client";

import { motion } from "framer-motion";
import { LocateFixed, MapPinned, X } from "lucide-react";
import type { GeolocationState } from "../hooks/useGeolocation";

interface LocationPromptProps {
  state: GeolocationState;
  onAllow: () => void;
  onSkip: () => void;
}

export function LocationPrompt({
  state,
  onAllow,
  onSkip,
}: LocationPromptProps) {
  if (state === "checking" || state === "success" || state === "skipped") {
    return null;
  }

  const isLoading = state === "loading";
  const hasLocationError = state === "denied" || state === "error";

  return (
    <>
      {/* Phones: one row above the results sheet, behind it when it opens. */}
      <aside
        className="absolute inset-x-3 bottom-20 z-[1001] flex items-center gap-2.5 rounded-2xl border border-green-200 bg-white py-2 pr-1.5 pl-2 shadow-[0_10px_28px_rgba(27,78,48,0.2)] md:hidden"
        aria-live="polite"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-500">
          <MapPinned className="size-4" aria-hidden />
        </span>
        <p className="line-clamp-2 min-w-0 flex-1 text-sm leading-tight font-bold text-green-500">
          {state === "denied"
            ? "Localização bloqueada no navegador"
            : state === "error"
              ? "Não recebemos sua localização"
              : "Ver o que tem perto de você"}
        </p>
        <button
          type="button"
          onClick={onAllow}
          disabled={isLoading}
          className="min-h-9 shrink-0 rounded-full bg-green-500 px-3.5 text-xs font-bold text-white transition-[background-color,scale] duration-150 hover:bg-green-200 active:scale-[0.96] disabled:cursor-wait disabled:bg-green-200"
        >
          {isLoading
            ? "Localizando..."
            : hasLocationError
              ? "Tentar de novo"
              : "Usar localização"}
        </button>
        <button
          type="button"
          onClick={onSkip}
          disabled={isLoading}
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-green-200 transition-colors hover:bg-green-100 hover:text-green-500 disabled:opacity-50"
          aria-label="Continuar sem localização"
        >
          <X className="size-4" aria-hidden />
        </button>
      </aside>

      <motion.aside
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", damping: 22, stiffness: 280 }}
        className="absolute inset-x-4 bottom-6 z-[1003] mx-auto max-w-md rounded-[1.75rem] border border-green-200 bg-white p-5 shadow-[0_18px_44px_rgba(27,78,48,0.24)] max-md:hidden sm:bottom-8"
        aria-live="polite"
      >
        <button
          type="button"
          onClick={onSkip}
          className="absolute top-3 right-3 rounded-full p-1.5 text-green-200 transition hover:bg-green-100 hover:text-green-500"
          aria-label="Continuar sem localização"
        >
          <X className="size-4" />
        </button>
        <div className="flex gap-3 pr-6">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-green-100 text-green-500">
            <MapPinned className="size-5" />
          </span>
          <div>
            <p className="font-lora text-black-100 text-xl font-semibold italic">
              {hasLocationError
                ? "Não conseguimos usar sua localização"
                : "Encontre o vegano perto de você"}
            </p>
            <p className="font-maitree mt-1 text-sm leading-relaxed text-green-500">
              {state === "denied"
                ? "A permissão está bloqueada no navegador. Você pode liberá-la ou continuar no mapa do Brasil."
                : state === "error"
                  ? "O dispositivo não retornou sua posição. Tente novamente ou continue sem localização."
                  : "Com sua localização, abrimos o mapa direto na sua região."}
            </p>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onSkip}
            disabled={isLoading}
            className="rounded-full px-4 py-2.5 text-sm font-bold text-green-500 transition hover:bg-green-100 disabled:opacity-50"
          >
            Ver o mapa do Brasil
          </button>
          <button
            type="button"
            onClick={onAllow}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-green-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-green-200 disabled:cursor-wait disabled:bg-green-200"
          >
            <LocateFixed
              className={isLoading ? "size-4 animate-pulse" : "size-4"}
            />
            {isLoading
              ? "Localizando..."
              : hasLocationError
                ? "Tentar novamente"
                : "Usar minha localização"}
          </button>
        </div>
      </motion.aside>
    </>
  );
}
