"use client";

import { CalendarPlus, MapPinPlus, X, type LucideIcon } from "lucide-react";

interface MapGuideCardProps {
  onAddPlace: () => void;
  onViewEvents: () => void;
  onClose: () => void;
}

export function MapGuideCard({
  onAddPlace,
  onViewEvents,
  onClose,
}: MapGuideCardProps) {
  return (
    <aside className="absolute inset-x-0 bottom-0 z-[1003] mx-auto flex max-h-[calc(100%-0.75rem)] flex-col overflow-hidden rounded-t-3xl border border-b-0 border-green-200 bg-white shadow-[0_12px_30px_rgba(27,78,48,0.18)] sm:top-20 sm:right-4 sm:bottom-auto sm:left-4 sm:block sm:max-w-md sm:overflow-visible sm:rounded-3xl sm:border sm:p-4">
      <div className="relative shrink-0 px-4 pt-6 pb-3 sm:p-0">
        <span
          className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-green-200/70 sm:hidden"
          aria-hidden
        />
        <button
          type="button"
          onClick={onClose}
          className="absolute top-2 right-2 flex size-10 items-center justify-center rounded-full text-green-200 transition-[background-color,color,scale] duration-150 hover:bg-green-100 hover:text-green-500 active:scale-[0.96] sm:-top-2 sm:-right-2"
          aria-label="Fechar explicação do mapa"
        >
          <X className="size-4" />
        </button>
        <div className="pr-7">
          <p className="font-maitree text-lg font-bold text-green-500">
            O que você quer adicionar?
          </p>
          <p className="mt-1 text-sm leading-relaxed text-green-500">
            Compartilhe um local fixo ou divulgue um evento com data marcada.
          </p>
        </div>
      </div>
      <div className="grid min-h-0 flex-1 touch-pan-y gap-2 overflow-y-auto overscroll-contain px-4 pb-4 sm:mt-4 sm:grid-cols-2 sm:overflow-visible sm:p-0">
        <GuideChoice
          icon={MapPinPlus}
          title="Adicionar local"
          description="Restaurante, café, feira permanente ou outro ponto vegano/vegetariano."
          onClick={onAddPlace}
        />
        <GuideChoice
          icon={CalendarPlus}
          title="Adicionar evento"
          description="Feira, oficina ou encontro com data e local definidos."
          onClick={onViewEvents}
        />
      </div>
    </aside>
  );
}

/** One choice card: icon on the left, title and description top-aligned. */
function GuideChoice({
  icon: Icon,
  title,
  description,
  onClick,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-start gap-3 rounded-2xl border border-green-100 bg-white p-3 text-left transition-[background-color,border-color,scale] duration-150 hover:border-green-200 hover:bg-green-100/60 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none active:scale-[0.96]"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-500">
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-bold text-green-500">{title}</span>
        <span className="text-xs leading-relaxed text-green-200">
          {description}
        </span>
      </span>
    </button>
  );
}
