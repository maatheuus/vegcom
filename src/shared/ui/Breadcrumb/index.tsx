import { cn } from "@/shared/lib/utils";
import { CaretRightIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export default function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn("w-full min-w-0", className)}>
      <ol className="font-maitree flex min-w-0 items-center gap-x-1.5 text-sm">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li
              key={`${item.label}-${index}`}
              className={cn("flex min-w-0 items-center gap-x-1.5", !isLast && index === 0 && "shrink-0")}
            >
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="max-w-40 truncate text-green-600 underline-offset-4 transition-colors hover:text-green-500 hover:underline md:max-w-xs"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className="truncate font-medium text-green-500"
                >
                  {item.label}
                </span>
              )}

              {!isLast && (
                <CaretRightIcon
                  size={12}
                  weight="bold"
                  aria-hidden="true"
                  className="shrink-0 text-green-600/60"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
