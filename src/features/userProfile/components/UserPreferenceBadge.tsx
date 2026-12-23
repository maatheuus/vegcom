"use client";

import { Preference } from "@/features/account";
import { cn } from "@/shared/lib/utils";
import Text from "@/shared/ui/Text";
import { LeafIcon, PlantIcon, SparkleIcon } from "@phosphor-icons/react";

interface UserPreferenceBadgeProps {
  preference: Preference;
  className?: string;
}

const PREFERENCE_CONFIG = {
  [Preference.VEGAN]: {
    label: "Vegano (a)",
    icon: LeafIcon,
    className: "bg-green-100 text-green-500 border-green-200/25",
  },
  [Preference.VEGETARIAN]: {
    label: "Vegetariano (a)",
    icon: PlantIcon,
    className: "bg-green-100 text-green-600 border-green-600/25",
  },
  [Preference.OTHER]: {
    label: "Outro",
    icon: SparkleIcon,
    className: "bg-green-50 text-green-600 border-green-600/25",
  },
};

export function UserPreferenceBadge({
  preference,
  className,
}: UserPreferenceBadgeProps) {
  // Some profiles were saved in lowercase ("vegan"), while the enum is uppercase.
  const config =
    PREFERENCE_CONFIG[String(preference).toUpperCase() as Preference];
  if (!config) return null;

  const Icon = config.icon;

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        config.className,
        className,
      )}
    >
      <Icon weight="fill" className="size-3.5" />
      <Text
        as="span"
        type={Text.Type.BodyFive}
        weight={Text.Weight.Medium}
        className="text-inherit"
      >
        {config.label}
      </Text>
    </div>
  );
}
