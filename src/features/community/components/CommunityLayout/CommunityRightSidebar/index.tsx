import { recipeApi } from "@/features/recipes";
import Col from "@/shared/ui/Layout/Helpers/Col";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import ChatWidget from "./ChatWidget";
import RecipeSuggestions from "./RecipeSuggestions";

export default function CommunityRightSidebar() {
  const { data, isLoading } = useQuery({
    queryKey: ["sidebar-recipes"],
    queryFn: recipeApi.getRecipes,
    staleTime: 1000 * 60 * 5,
  });

  return (
    <aside className="sticky top-20 hidden h-full w-full max-w-[260px] shrink-0 self-start overflow-hidden bg-green-50 lg:block xl:max-w-[320px]">
      <Col className="h-full gap-y-4 overflow-y-auto py-2">
        <ChatWidget />
        <RecipeSuggestions data={data} isLoading={isLoading} />
        <div className="font-maitree px-1 text-xs leading-relaxed text-green-600">
          <Link
            href="/privacy"
            className="underline underline-offset-2 transition-colors hover:text-green-500"
          >
            Privacidade
          </Link>
          <p>
            © {new Date().getFullYear()} VegCom. Dedicado ao meu grande amigo,
            obrigado por tudo Rafa!
          </p>
        </div>
      </Col>
    </aside>
  );
}
