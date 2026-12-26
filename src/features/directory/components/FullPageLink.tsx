import Link from "next/link";
import type { DirectoryItem } from "../types";

/** Next to the title of a place or an event: opens its own page. */
export function FullPageLink({ kind, item }: DirectoryItem) {
  // Pending and rejected items have no public page yet.
  if (item.status === "pending" || item.status === "rejected") return null;

  return (
    <Link
      href={`/explore/${kind}/${item.id}`}
      className="inline-flex min-h-8 shrink-0 items-center text-xs font-bold whitespace-nowrap text-green-500! underline! decoration-green-200 underline-offset-4 hover:decoration-green-500"
    >
      Ver página completa
    </Link>
  );
}
