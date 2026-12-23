import clsx from "clsx";

interface FormActionsProps {
  submitLabel: string;
  /** Texto exibido com o spinner; quando definido, o envio está em andamento. */
  pendingLabel?: string;
  isDisabled: boolean;
  onCancel: () => void;
}

export function FormActions({
  submitLabel,
  pendingLabel,
  isDisabled,
  onCancel,
}: FormActionsProps) {
  const isBlocked = isDisabled || Boolean(pendingLabel);

  return (
    <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-green-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-end">
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-full px-5 text-sm font-bold text-green-500 transition-colors hover:bg-green-100 focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:outline-none sm:w-auto"
      >
        Cancelar
      </button>
      <button
        type="submit"
        disabled={isBlocked}
        className={clsx(
          "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition-colors duration-150 sm:w-auto",
          "focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:outline-none",
          isBlocked
            ? "cursor-not-allowed border border-green-200 bg-green-100 text-green-500"
            : "bg-green-500 text-white hover:bg-green-200",
        )}
      >
        {pendingLabel ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-green-500 border-t-transparent" />
            {pendingLabel}
          </>
        ) : (
          submitLabel
        )}
      </button>
    </div>
  );
}
