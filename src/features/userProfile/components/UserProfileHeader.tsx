import { getInitials } from "@/features/account/components/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import Col from "@/shared/ui/Layout/Helpers/Col";
import Row from "@/shared/ui/Layout/Helpers/Row";
import Text from "@/shared/ui/Text";
import { MapPinIcon } from "@phosphor-icons/react/ssr";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { UserProfileDetails } from "../types";
import { UserCulinaryLevelBadge } from "./UserCulinaryLevelBadge";
import { UserPreferenceBadge } from "./UserPreferenceBadge";

interface UserProfileHeaderProps {
  user: UserProfileDetails;
}

export function UserProfileHeader({ user }: UserProfileHeaderProps) {
  const recipeCount = user?.recipes?.length ?? 0;
  const postCount = user?.posts?.length ?? 0;

  const joinedDate = user?.createdAt
    ? format(new Date(user.createdAt), "MMMM 'de' yyyy", { locale: ptBR })
    : null;

  const joinedMonthYear = user?.createdAt
    ? format(new Date(user.createdAt), "MMMM yyyy", { locale: ptBR })
    : "—";

  return (
    <div className="w-full rounded-2xl border border-green-100 bg-white p-5 md:p-8">
      <Row className="items-start gap-4 md:gap-6">
        <div className="shrink-0 rounded-full bg-green-50 p-1 ring-2 ring-green-200">
          <Avatar className="size-16 md:size-24">
            <AvatarImage
              src={user?.informations?.avatarUrl}
              alt={user?.name}
              className="object-cover"
            />
            <AvatarFallback className="font-lora bg-green-100 text-2xl font-bold text-green-500 capitalize md:text-4xl">
              {user?.name ? getInitials(user.name) : "U"}
            </AvatarFallback>
          </Avatar>
        </div>

        <Col className="min-w-0 gap-2">
          <Text
            as="h1"
            type={Text.Type.HeadingThree}
            weight={Text.Weight.Bold}
            className="font-lora leading-tight break-words text-green-500"
          >
            {user?.name}
          </Text>

          <Row className="font-maitree flex-wrap items-center gap-x-2 gap-y-1 text-xs text-green-600">
            {user?.informations?.location && (
              <Row className="items-center gap-1">
                <MapPinIcon size={12} weight="fill" />
                <span className="capitalize">{user.informations.location}</span>
              </Row>
            )}
            {user?.informations?.location && joinedDate && (
              <span aria-hidden="true">·</span>
            )}
            {joinedDate && <span>Membro desde {joinedDate}</span>}
          </Row>

          <Row className="mt-0.5 flex-wrap gap-1.5">
            {user?.informations?.preference && (
              <UserPreferenceBadge preference={user.informations.preference} />
            )}
            {user?.informations?.culinaryLevel && (
              <UserCulinaryLevelBadge level={user.informations.culinaryLevel} />
            )}
          </Row>
        </Col>
      </Row>

      {user?.informations?.aboutInfo && (
        <p className="font-maitree mt-4 max-w-2xl text-sm leading-relaxed break-words text-green-600">
          {user.informations.aboutInfo}
        </p>
      )}

      <dl className="mt-5 grid grid-cols-3 border-t border-green-100 pt-4">
        <Stat value={String(recipeCount)} label={recipeCount === 1 ? "receita" : "receitas"} />
        <Stat value={String(postCount)} label={postCount === 1 ? "post" : "posts"} />
        <Stat value={joinedMonthYear} label="membro" />
      </dl>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col-reverse items-center gap-0.5 text-center">
      <dt className="font-maitree text-xs text-green-600">{label}</dt>
      <dd className="font-lora text-lg font-bold text-green-500 first-letter:uppercase md:text-xl">
        {value}
      </dd>
    </div>
  );
}
