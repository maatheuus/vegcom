"use client";

import { CulinaryLevel } from "@/features/account";
import { cn } from "@/shared/lib/utils";
import Text from "@/shared/ui/Text";
import {
  CookingPotIcon,
  FireIcon,
  GraduationCapIcon,
  type Icon,
} from "@phosphor-icons/react";

interface UserCulinaryLevelBadgeProps {
  level: CulinaryLevel;
  className?: string;
}

const LEVEL_CONFIG: Record<CulinaryLevel, { label: string; icon: Icon }> = {
  [CulinaryLevel.BEGINNER]: { label: "Queima tudo", icon: FireIcon },
  [CulinaryLevel.INTERMEDIATE]: {
    label: "Acerta o arroz soltinho",
    icon: CookingPotIcon,
  },
  [CulinaryLevel.ADVANCED]: {
    label: "Todo mundo pede a receita",
    icon: GraduationCapIcon,
  },
};

export function UserCulinaryLevelBadge({
  level,
  className,
}: UserCulinaryLevelBadgeProps) {
  // Some profiles were saved in lowercase ("beginner"), while the enum is uppercase.
  const config = LEVEL_CONFIG[String(level).toUpperCase() as CulinaryLevel];
  if (!config) return null;

  const LevelIcon = config.icon;

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 rounded-full border border-green-600/25 bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-600",
        className,
      )}
    >
      <LevelIcon weight="fill" className="size-3.5" />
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
