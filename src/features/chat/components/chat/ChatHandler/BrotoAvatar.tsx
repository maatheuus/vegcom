import { BrotoCustomIcon } from "@icons";

// Desktop: round avatar beside the reply. Mobile replies span the full width,
// so the avatar becomes a small "Broto" label above the text instead.
export function BrotoAvatar() {
  return (
    <div
      aria-hidden
      className="mt-1 hidden size-8 shrink-0 items-center justify-center rounded-full bg-green-500 text-green-50 md:flex"
    >
      <BrotoCustomIcon size={20} />
    </div>
  );
}

export function BrotoMobileLabel() {
  return (
    <div className="mb-1.5 flex items-center gap-1.5 md:hidden">
      <span className="flex size-6 items-center justify-center rounded-full bg-green-500 text-green-50">
        <BrotoCustomIcon size={15} />
      </span>
      <span className="font-lora text-sm font-semibold text-green-500 italic">
        Broto
      </span>
    </div>
  );
}
