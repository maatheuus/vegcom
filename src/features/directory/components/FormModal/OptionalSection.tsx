"use client";

import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

/** Fields that help but aren't needed to send: closed until asked for. */
export function OptionalSection({
  id,
  defaultOpen,
  children,
}: {
  id: string;
  defaultOpen: boolean;
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section className="border-t border-green-100 pt-3">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={() => setIsOpen((current) => !current)}
        className="flex min-h-10 w-full items-center justify-between gap-3 text-left text-sm font-bold text-green-500"
      >
        <span>
          Mais detalhes{" "}
          <span className="font-normal text-green-200">(opcional)</span>
        </span>
        <ChevronDown
          className={clsx(
            "size-4 transition-transform duration-200",
            isOpen && "rotate-180",
          )}
          aria-hidden
        />
      </button>
      {isOpen && (
        <div id={id} className="mt-3 flex flex-col gap-4">
          {children}
        </div>
      )}
    </section>
  );
}

/** Small heading for one group of fields ("O que é", "Onde fica"). */
export function FormSectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-bold tracking-[0.14em] text-green-200 uppercase">
      {children}
    </h3>
  );
}
