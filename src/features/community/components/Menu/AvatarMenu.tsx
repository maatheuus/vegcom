"use client";

import { getInitials } from "@/features/account/components/utils";
import { useGetUser } from "@/features/auth/api/queries/getAuthApiClient";
import LoginLink from "@/features/auth/components/Login/LoginLink";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { getIncompleteProfileFields } from "@/features/auth/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/DropdownMenu";
import {
  BookmarkSimpleIcon,
  LightbulbFilamentIcon,
  PlantIcon,
  SignInIcon,
  SignOutIcon,
  UserCircleIcon,
  UserIcon,
  UserPlusIcon,
} from "@phosphor-icons/react";
import { cn } from "@/shared/lib/utils";
import Link from "next/link";

const itemClassName =
  "font-lora min-h-11 gap-3 rounded-[0.625rem] px-3 text-base text-green-500 [&_svg]:size-5";

export default function AvatarMenu() {
  const { data: user } = useGetUser();
  const { handleLogout, isPending } = useLogout();

  const isProfileIncomplete =
    !!user && getIncompleteProfileFields(user.informations).length > 0;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        id="nav-avatar"
        aria-label={
          isProfileIncomplete ? "Sua conta, perfil incompleto" : "Sua conta"
        }
        className={cn(
          "group/user relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-[scale,background-color] duration-150 active:scale-[0.96]",
          user
            ? "lg:h-9 lg:w-auto lg:gap-x-2 lg:rounded-lg lg:bg-green-100 lg:px-1.5 lg:hover:bg-green-200"
            : "lg:hidden",
        )}
      >
        {user && (
          <span className="font-lora hidden items-center gap-x-2 text-base font-medium text-green-200 italic transition-colors group-hover/user:text-green-50 lg:flex">
            <UserCircleIcon size={18} aria-hidden />
            <span className="max-w-[8rem] truncate">
              {user.name.split(" ").slice(0, 2).join(" ")}
            </span>
          </span>
        )}
        <Avatar className="size-9 bg-green-100 lg:hidden">
          <AvatarImage
            src={user?.informations?.avatarUrl ?? undefined}
            alt=""
          />
          <AvatarFallback className="bg-green-100 text-sm text-green-500">
            {user?.name ? getInitials(user.name) : <UserIcon size={20} />}
          </AvatarFallback>
        </Avatar>
        {isProfileIncomplete && (
          <span
            className="absolute top-0.5 right-0.5 size-2.5 rounded-full bg-orange-500 ring-2 ring-green-50"
            aria-hidden
          />
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="z-[1600] w-60 rounded-2xl border-0 p-1.5 shadow-xl"
      >
        {user ? (
          <>
            <DropdownMenuLabel className="font-maitree truncate px-3 text-base text-green-500">
              {user.name}
            </DropdownMenuLabel>
            <DropdownMenuItem asChild className={itemClassName}>
              <Link href="/account">
                <UserIcon aria-hidden />
                Minha conta
                {isProfileIncomplete && (
                  <span className="ml-auto text-xs opacity-80">Completar</span>
                )}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className={itemClassName}>
              <Link href="/account/subscription">
                <PlantIcon aria-hidden />
                Assinatura
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              asChild
              className={cn(itemClassName, "max-md:hidden")}
            >
              <Link href="/account/favorites">
                <BookmarkSimpleIcon aria-hidden />
                Salvos
              </Link>
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuItem asChild className={itemClassName}>
              <LoginLink>
                <SignInIcon aria-hidden />
                Entrar
              </LoginLink>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className={itemClassName}>
              <Link href="/signup">
                <UserPlusIcon aria-hidden />
                Cadastrar
              </Link>
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuItem asChild className={itemClassName}>
          <Link href="/curiosities">
            <LightbulbFilamentIcon aria-hidden />
            Curiosidades
          </Link>
        </DropdownMenuItem>
        {user && (
          <>
            <DropdownMenuSeparator className="bg-green-500/15" />
            <DropdownMenuItem
              className={itemClassName}
              disabled={isPending}
              onSelect={() => handleLogout()}
            >
              <SignOutIcon aria-hidden />
              Sair
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
