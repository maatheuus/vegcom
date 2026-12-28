interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  /** "plain" puts the icon in a circle and leaves the label to screen readers. */
  variant?: "card" | "plain";
}

export function InfoRow({
  icon,
  label,
  value,
  variant = "card",
}: InfoRowProps) {
  if (variant === "plain") {
    return (
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-500">
          {icon}
        </span>
        <div className="min-w-0 flex-1 py-1.5 text-[0.9375rem] leading-6 font-medium break-words text-green-500">
          <span className="sr-only">{label}: </span>
          {value}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 shrink-0 text-green-500">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold tracking-[0.14em] text-green-200 uppercase">
          {label}
        </p>
        <div className="text-sm leading-relaxed font-semibold break-words text-green-500">
          {value}
        </div>
      </div>
    </div>
  );
}
