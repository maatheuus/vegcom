import { BrotoCustomIcon } from "@icons";
import {
  ChefHatIcon,
  LightbulbFilamentIcon,
  MapTrifoldIcon,
  PlantIcon,
  PlusCircleIcon,
  UserCircleIcon,
} from "@phosphor-icons/react";

export type NavLink = {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
};

export const menuConfig = {
  brand: { href: "/", logo: "/logo-green.png" },
  centerLinks: [
    { label: "Receitas", href: "/recipes", icon: ChefHatIcon },
    { label: "Explorar", href: "/explore", icon: MapTrifoldIcon },
    { label: "Nova receita", href: "/new-recipe", icon: PlusCircleIcon },
    { label: "Chat", href: "/chat", icon: BrotoCustomIcon },
    {
      label: "Curiosidades",
      href: "/curiosities",
      icon: LightbulbFilamentIcon,
    },
  ] satisfies NavLink[],
  upgradeLink: {
    label: "Upgrade",
    href: "/account/subscription",
    icon: PlantIcon,
  },
  accountLink: {
    label: "Minha conta",
    href: "/account",
    icon: UserCircleIcon,
  },
};
