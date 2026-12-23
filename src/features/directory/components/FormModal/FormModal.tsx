"use client";

import { ArrowLeftRight, X } from "lucide-react";
import styles from "../../directory.module.css";

interface FormModalProps {
  isOpen: boolean;
  title: string;
  icon: React.ReactNode;
  onClose: () => void;
  /** Switches to the other add form (place ⇄ event). */
  switchAction?: { label: string; onClick: () => void };
  children: React.ReactNode;
}

export function FormModal({
  isOpen,
  title,
  icon,
  onClose,
  switchAction,
  children,
}: FormModalProps) {
  if (!isOpen) return null;

  return (
    <>
      <div
        className={`${styles.overlayEnter} fixed inset-0 z-[1300] bg-black/30`}
        onClick={onClose}
        aria-hidden
      />
      <div
        className={`${styles.modalEnter} fixed inset-4 z-[1400] m-auto flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-green-200 bg-white shadow-2xl sm:max-h-[90vh]`}
        role="dialog"
        aria-modal
        aria-label={title}
      >
        <div className="flex items-center gap-2 border-b border-green-100 px-5 py-4">
          <div className="flex min-w-0 flex-1 items-center gap-2 text-green-500">
            {icon}
            <h2 className="truncate text-base font-semibold">{title}</h2>
          </div>
          {switchAction && (
            <button
              type="button"
              onClick={switchAction.onClick}
              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-green-200 bg-white px-3 text-xs font-bold text-green-500 transition-colors hover:bg-green-100 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none"
            >
              <ArrowLeftRight className="size-3.5" aria-hidden />
              {switchAction.label}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-green-200 transition-colors hover:bg-green-100 hover:text-green-500 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </>
  );
}
