import { useSetRecipeFeedback } from "@/features/chat/api/queries/getChatApiClient";
import type {
  RecipeFeedbackRating,
  RecipeFeedbackReason,
} from "@/features/chat/api/types";
import { toast } from "@/shared/hooks/use-toast";
import Textarea from "@/shared/ui/TextArea";
import { ThumbsDownIcon, ThumbsUpIcon } from "@phosphor-icons/react";
import clsx from "clsx";
import { useState } from "react";

const REASONS: { value: RecipeFeedbackReason; label: string }[] = [
  { value: "NOT_VEGAN", label: "Ingrediente não vegano" },
  { value: "WRONG_QUANTITIES", label: "Quantidades estranhas" },
  { value: "CONFUSING_STEPS", label: "Passos confusos" },
  { value: "NOT_WHAT_I_ASKED", label: "Não era o que pedi" },
  { value: "OTHER", label: "Outro" },
];

interface Props {
  messageId: number;
  recipeIndex: number;
  /** A vote is final: once set, only the chosen thumb is shown. */
  initialRating?: RecipeFeedbackRating;
}

export default function RecipeFeedback({
  messageId,
  recipeIndex,
  initialRating,
}: Props) {
  const [rating, setRating] = useState<RecipeFeedbackRating | null>(
    initialRating ?? null,
  );
  const [reasons, setReasons] = useState<RecipeFeedbackReason[]>([]);
  const [comment, setComment] = useState("");
  const [isReasonOpen, setIsReasonOpen] = useState(false);

  const { mutateAsync: saveFeedback, isPending: isSaving } =
    useSetRecipeFeedback();

  const showError = () =>
    toast({
      title: "Não foi possível salvar sua avaliação",
      description: "Tente de novo em instantes.",
      variant: "destructive",
    });

  const handleRate = async (next: RecipeFeedbackRating) => {
    setRating(next);
    setIsReasonOpen(next === "DOWN");

    try {
      await saveFeedback({ messageId, recipeIndex, rating: next });
    } catch {
      setRating(null);
      setIsReasonOpen(false);
      showError();
    }
  };

  const toggleReason = (reason: RecipeFeedbackReason) =>
    setReasons((current) =>
      current.includes(reason)
        ? current.filter((item) => item !== reason)
        : [...current, reason],
    );

  const handleSendReasons = async () => {
    try {
      await saveFeedback({
        messageId,
        recipeIndex,
        rating: "DOWN",
        reasons,
        comment: comment.trim() || undefined,
      });
      setIsReasonOpen(false);
    } catch {
      showError();
    }
  };

  const statusText = !rating
    ? "Essa receita ficou boa?"
    : isReasonOpen
      ? "Poxa, vamos melhorar."
      : "Obrigado pelo retorno!";

  return (
    <div className="flex flex-col gap-3 border-t border-green-100 pt-3">
      <div className="flex items-center justify-between gap-3">
        <span
          aria-live="polite"
          className="font-maitree text-sm text-green-700"
        >
          {statusText}
        </span>
        {rating ? (
          <span
            role="img"
            aria-label={
              rating === "UP"
                ? "Você gostou da receita"
                : "Você não gostou da receita"
            }
            className="flex size-7 items-center justify-center rounded-full bg-green-500 text-green-50"
          >
            {rating === "UP" ? (
              <ThumbsUpIcon size={14} weight="fill" />
            ) : (
              <ThumbsDownIcon size={14} weight="fill" />
            )}
          </span>
        ) : (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleRate("UP")}
              disabled={isSaving}
              aria-label="Gostei da receita"
              title="Gostei"
              className="flex size-7 cursor-pointer items-center justify-center rounded-full text-green-700 transition-colors hover:bg-green-50 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none disabled:cursor-default"
            >
              <ThumbsUpIcon size={14} />
            </button>
            <button
              type="button"
              onClick={() => handleRate("DOWN")}
              disabled={isSaving}
              aria-label="Não gostei da receita"
              title="Não gostei"
              className="flex size-7 cursor-pointer items-center justify-center rounded-full text-green-700 transition-colors hover:bg-green-50 focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none disabled:cursor-default"
            >
              <ThumbsDownIcon size={14} />
            </button>
          </div>
        )}
      </div>

      {isReasonOpen && (
        <div className="flex flex-col gap-3 rounded-lg bg-green-50/60 p-3">
          <span className="font-lora text-sm font-semibold text-green-800">
            O que não ficou bom?
          </span>
          <div className="flex flex-wrap gap-2">
            {REASONS.map(({ value, label }) => {
              const isSelected = reasons.includes(value);
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => toggleReason(value)}
                  aria-pressed={isSelected}
                  className={clsx(
                    "font-maitree cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none",
                    isSelected
                      ? "border-green-500 bg-green-500 text-green-50"
                      : "border-green-200 bg-white text-green-700 hover:bg-green-50",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <Textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            maxLength={500}
            rows={2}
            placeholder="Quer contar mais? (opcional)"
            aria-label="Comentário sobre a receita"
            className="min-h-[72px] max-w-none bg-white pb-2"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsReasonOpen(false)}
              className="font-lora cursor-pointer rounded-lg px-3 py-2 text-sm text-green-700 transition-colors hover:bg-green-100"
            >
              Agora não
            </button>
            <button
              type="button"
              onClick={handleSendReasons}
              disabled={isSaving || (reasons.length === 0 && !comment.trim())}
              className="font-lora cursor-pointer rounded-lg bg-green-500 px-4 py-2 text-sm font-semibold text-green-50 transition-colors hover:bg-green-600 disabled:cursor-default disabled:opacity-50"
            >
              Enviar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
