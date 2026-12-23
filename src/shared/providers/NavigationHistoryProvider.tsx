"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type RefObject,
} from "react";

interface NavigationHistoryContextValue {
  previousPath: string | null;
  goBack: (fallback?: string) => void;
}

const NavigationHistoryContext =
  createContext<NavigationHistoryContextValue | null>(null);

// Pages that "Voltar" should never send the user back to: forms already
// submitted and auth screens already passed.
const SKIPPED_ON_BACK = [
  /^\/new-recipe/,
  /^\/edit-recipe\//,
  /^\/(login|signup|forgot-password)/,
];

const pathOf = (url: string) => url.split("?")[0];

function HistoryTracker({ historyRef }: { historyRef: RefObject<string[]> }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const query = searchParams.toString();
    const url = query ? `${pathname}?${query}` : pathname;
    const history = historyRef.current;
    const last = history.at(-1);

    // A query change on the same page (filters, form steps) updates the
    // entry instead of adding one, so going back keeps the latest query.
    historyRef.current =
      last && pathOf(last) === pathname
        ? [...history.slice(0, -1), url]
        : [...history, url];
  }, [pathname, searchParams, historyRef]);

  return null;
}

export function NavigationHistoryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const historyRef = useRef<string[]>([]);

  const goBack = useCallback(
    (fallback = "/") => {
      const history = historyRef.current;
      const currentPath = pathOf(history.at(-1) ?? "");

      for (let index = history.length - 2; index >= 0; index--) {
        const path = pathOf(history[index]);
        if (
          path === currentPath ||
          SKIPPED_ON_BACK.some((pattern) => pattern.test(path))
        ) {
          continue;
        }

        historyRef.current = history.slice(0, index + 1);
        router.push(history[index]);
        return;
      }

      router.push(fallback);
    },
    [router],
  );

  const previousPath =
    historyRef.current.length >= 2
      ? historyRef.current[historyRef.current.length - 2]
      : null;

  return (
    <NavigationHistoryContext.Provider value={{ previousPath, goBack }}>
      <Suspense fallback={null}>
        <HistoryTracker historyRef={historyRef} />
      </Suspense>
      {children}
    </NavigationHistoryContext.Provider>
  );
}

export function useNavigationHistory() {
  const ctx = useContext(NavigationHistoryContext);
  if (!ctx) throw new Error("useNavigationHistory must be used inside NavigationHistoryProvider");
  return ctx;
}
