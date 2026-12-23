"use client";

import { Categories } from "@/features/recipes/components/Categories";
import { ClearFiltersButton } from "@/features/recipes/components/ClearFiltersButton";
import { SearchBar } from "@/features/recipes/components/SearchBar";
import Button from "@/shared/ui/Button";
import Row from "@/shared/ui/Layout/Helpers/Row";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import clsx from "clsx";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

// Params that narrow the list: with any of them the bar starts open, so the
// active search or category stays visible after a reload.
const ACTIVE_FILTER_PARAMS = ["q", "mealType", "prepTime", "highlight"];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface Props extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export default function HeaderComponent({ children }: Props) {
  const searchParams = useSearchParams();
  const [isSearchOpen, setIsSearchOpen] = useState(() =>
    ACTIVE_FILTER_PARAMS.some((param) => searchParams.has(param)),
  );

  return (
    <div className="w-full">
      <Row className="items-center justify-between">
        {children}
        <Button
          onClick={() => setIsSearchOpen(!isSearchOpen)}
          variant="none"
          size="icon"
          aria-label={isSearchOpen ? "Fechar busca" : "Buscar receitas"}
          aria-expanded={isSearchOpen}
          aria-controls="mobile-recipe-search"
          className={clsx(
            "rounded-full transition-colors duration-200 md:hidden",
            isSearchOpen
              ? "bg-green-500 text-green-50 hover:bg-green-200"
              : "bg-green-100 text-green-500 hover:bg-green-500 hover:text-green-50",
          )}
        >
          <MagnifyingGlassIcon className="h-5 w-5" />
        </Button>
      </Row>

      {/* Mobile: the bar opens under the title and pushes the content down,
          so nothing sits on top of the featured recipe. Touch has no hover,
          so the fields start in their hover color. Typed text stays 16px:
          iOS zooms into smaller inputs. */}
      {/* Height animates so the content below slides instead of jumping.
          Overflow is hidden only while it moves, so the focus shadow shows. */}
      <MotionConfig reducedMotion="user">
        <AnimatePresence initial={false}>
          {isSearchOpen && (
            <motion.div
              key="mobile-recipe-search"
              id="mobile-recipe-search"
              initial={{ height: 0, opacity: 0, overflow: "hidden" }}
              animate={{
                height: "auto",
                opacity: 1,
                transitionEnd: { overflow: "visible" },
              }}
              exit={{ height: 0, opacity: 0, overflow: "hidden" }}
              transition={{ duration: 0.28, ease: EASE_OUT }}
              className="md:hidden"
            >
              <motion.div
                initial={{ y: -8 }}
                animate={{ y: 0 }}
                exit={{ y: -8 }}
                transition={{ duration: 0.28, ease: EASE_OUT }}
                className="flex items-center gap-2 pt-3"
              >
                <SearchBar
                  className="min-w-0 flex-1"
                  iconClassName="!h-4 !w-4"
                  inputClassName="!bg-green-500 !py-1.5 !text-green-50 placeholder:text-sm placeholder:!text-green-50"
                />
                <Categories triggerClassName="!w-auto shrink-0 !bg-green-500 !py-2 text-sm !text-green-50" />
                <ClearFiltersButton />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </div>
  );
}
