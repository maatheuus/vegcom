import {
  CheckIcon,
  ChefHatIcon,
  ListBulletsIcon,
  MagnifyingGlassIcon,
} from "@phosphor-icons/react";

const steps = [
  {
    title: "Fundamentos",
    subtitle: "Título, foto, categoria",
    Icon: ChefHatIcon,
  },
  {
    title: "A receita",
    subtitle: "Ingredientes e preparo",
    Icon: ListBulletsIcon,
  },
  {
    title: "Revisar & publicar",
    subtitle: "Dicas e imagens extras",
    Icon: MagnifyingGlassIcon,
  },
];

interface StepIndicatorProps {
  currentStep: number;
  isStepReachable: (step: number) => boolean;
  onStepClick: (step: number) => void;
}

export default function StepIndicator({
  currentStep,
  isStepReachable,
  onStepClick,
}: StepIndicatorProps) {
  return (
    <div className="flex touch-pan-x gap-2 overflow-x-auto scroll-auto rounded-xl bg-green-500 p-2">
      {steps.map(({ title, subtitle, Icon }, index) => {
        const stepNum = index + 1;
        const isActive = currentStep === stepNum;
        const isCompleted = currentStep > stepNum;
        const isClickable = !isActive && isStepReachable(stepNum);

        return (
          <button
            key={stepNum}
            type="button"
            onClick={() => onStepClick(stepNum)}
            disabled={!isClickable}
            aria-current={isActive ? "step" : undefined}
            className={`flex flex-1 items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none disabled:cursor-default ${
              isActive || isCompleted ? "bg-green-50" : ""
            } ${isClickable ? "cursor-pointer" : ""} ${
              isClickable && !isCompleted ? "hover:bg-green-50/10" : ""
            }`}
          >
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-semibold ${
                isActive || isCompleted
                  ? "bg-green-500 text-green-50"
                  : "bg-green-500/30 text-green-50"
              }`}
            >
              {isCompleted ? (
                <CheckIcon size={18} weight="bold" />
              ) : (
                <Icon size={18} weight="bold" />
              )}
            </div>

            <div className="min-w-0">
              <p
                className={`font-lora truncate text-sm font-bold md:text-base ${
                  isActive || isCompleted ? "text-green-500" : "text-green-50"
                }`}
              >
                {title}
              </p>
              <p
                className={`truncate text-xs md:text-sm ${
                  isActive || isCompleted
                    ? "text-green-500/70"
                    : "text-green-50/60"
                }`}
              >
                {subtitle}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
