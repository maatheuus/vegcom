import { BrotoCustomIcon } from "@icons";
import {
  BookmarkSimpleIcon,
  ChefHatIcon,
  LightbulbFilamentIcon,
  MapTrifoldIcon,
  PlantIcon,
  PlusCircleIcon,
  UsersIcon,
} from "@phosphor-icons/react";

/** localStorage flag: the visitor has already opened the map. */
export const MAP_FEATURE_SEEN_KEY = "vegcom-map-feature-intro-seen";

export type NavLink = {
  id: string;
  label: string;
  href: string;
  icon: React.ComponentType<{
    size?: number;
    weight?: "regular" | "fill";
    className?: string;
  }>;
  /** Path prefixes that light this link up, when they differ from `href`. */
  activePaths?: string[];
  /** Asks for login in place, with this title, when nobody is logged in. */
  loginTitle?: string;
  className?: string;
};

// Used by both menus, so a name or an icon never differs between them.
const recipesLink: NavLink = {
  id: "recipes",
  label: "Receitas",
  href: "/recipes",
  icon: ChefHatIcon,
};

const exploreLink: NavLink = {
  id: "explore",
  label: "Explorar",
  href: "/explore",
  icon: MapTrifoldIcon,
};

const chatLink: NavLink = {
  id: "chat",
  label: "Broto",
  href: "/chat",
  icon: BrotoCustomIcon,
  loginTitle: "Entre para conversar com o Broto",
};

export const menuConfig = {
  brand: {
    href: "/",
    logo: "/logo-green.png",
  },
  /** Header links, from `md` up. */
  desktopLinks: [
    recipesLink,
    exploreLink,
    {
      id: "new-recipe",
      label: "Nova receita",
      href: "/new-recipe",
      icon: PlusCircleIcon,
      // Below xl there is no room for it; the create button covers it there.
      className: "max-xl:hidden",
    },
    chatLink,
    {
      id: "curiosities",
      label: "Curiosidades",
      href: "/curiosities",
      icon: LightbulbFilamentIcon,
    },
  ] satisfies NavLink[] as NavLink[],
  /** Bottom bar links, below `md`. */
  mainLinks: [
    {
      id: "community",
      label: "Comunidade",
      href: "/",
      icon: UsersIcon,
      activePaths: ["/community"],
    },
    recipesLink,
    exploreLink,
    chatLink,
    {
      id: "favorites",
      label: "Salvos",
      href: "/account/favorites",
      icon: BookmarkSimpleIcon,
      loginTitle: "Entre para ver o que você salvou",
    },
  ] satisfies NavLink[] as NavLink[],
  upgradeLink: {
    id: "upgrade",
    label: "Upgrade",
    href: "/account/subscription",
    icon: PlantIcon,
  } satisfies NavLink,
};
