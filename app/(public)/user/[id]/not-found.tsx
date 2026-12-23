import Button from "@/shared/ui/Button";
import Col from "@/shared/ui/Layout/Helpers/Col";
import Text from "@/shared/ui/Text";
import { UserCircleDashedIcon } from "@phosphor-icons/react/dist/ssr";

export default function UserNotFound() {
  return (
    <Col className="min-h-[70vh] items-center justify-center gap-y-4 px-4 text-center">
      <UserCircleDashedIcon size={72} weight="duotone" className="text-green-200" />

      <Text
        as="h1"
        type={Text.Type.HeadingThree}
        weight={Text.Weight.SemiBold}
        className="font-lora text-green-500"
      >
        Perfil não encontrado
      </Text>

      <Text as="p" type={Text.Type.BodyThree} className="font-maitree max-w-md text-green-600">
        Esse perfil não existe ou foi removido. Que tal descobrir outras pessoas
        e receitas da comunidade?
      </Text>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <Button.Link href="/">Ir para a comunidade</Button.Link>
        <Button.Link
          href="/recipes"
          variant="outline"
          className="hover:border-green-200/30 hover:bg-green-100"
        >
          Ver receitas
        </Button.Link>
      </div>
    </Col>
  );
}
