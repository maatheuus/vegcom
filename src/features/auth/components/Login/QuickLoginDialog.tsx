"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { XIcon } from "@phosphor-icons/react";
import Link from "next/link";
import LoginForm from "./Form";

interface QuickLoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  onSuccess: () => void;
}

/** Login over the current screen, so the person keeps their place. */
export default function QuickLoginDialog({
  open,
  onOpenChange,
  title,
  onSuccess,
}: QuickLoginDialogProps) {
  const next = open ? window.location.pathname + window.location.search : "";

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        {/* React events bubble through portals: without this, a press in here
            would drag the sheet that holds the button. */}
        <div onPointerDown={(event) => event.stopPropagation()}>
          <DialogPrimitive.Overlay
            onClick={() => onOpenChange(false)}
            className="fixed inset-0 z-[2040] bg-black/30"
          />
          <DialogPrimitive.Content
            aria-describedby={undefined}
            className="fixed inset-4 z-[2050] m-auto h-fit max-h-[calc(100dvh-2rem)] max-w-sm overflow-y-auto rounded-2xl border border-green-200 bg-green-50 pt-6 pb-6 shadow-2xl focus:outline-none"
          >
            <DialogPrimitive.Title className="font-maitree px-5 pr-14 text-xl leading-tight font-bold text-balance text-green-500">
              {title}
            </DialogPrimitive.Title>
            <LoginForm onSuccess={onSuccess} />
            <p className="font-lora mt-4 px-5 text-center text-sm font-medium">
              Não tem uma conta?{" "}
              <Link
                href={`/signup?next=${encodeURIComponent(next)}`}
                className="font-semibold text-green-500"
              >
                Registre-se agora
              </Link>
            </p>
            <DialogPrimitive.Close
              aria-label="Fechar"
              className="absolute top-3.5 right-3 inline-flex size-10 items-center justify-center rounded-full text-green-500 transition-[background-color,scale] duration-150 hover:bg-green-100 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none active:scale-[0.96]"
            >
              <XIcon size={18} aria-hidden />
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </div>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
