"use client";

import clsx from "clsx";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Four lines of text plus the top margin of the body. */
const COLLAPSED_HEIGHT = 104;
/** Below two hidden lines, the button would take as much room as the text. */
const MIN_HIDDEN_HEIGHT = 48;

/** Cuts long posts in the feed and opens them in place. */
export default function PostBody({ children }: { children: ReactNode }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [isLong, setIsLong] = useState(true);
  const [hasMeasured, setHasMeasured] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const observer = new ResizeObserver(() => {
      setIsLong(content.offsetHeight >= COLLAPSED_HEIGHT + MIN_HIDDEN_HEIGHT);
      setHasMeasured(true);
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  const isCut = isLong && !isExpanded;

  return (
    <div>
      <div
        className={clsx(
          isCut && "overflow-hidden",
          isCut &&
            hasMeasured &&
            "[mask-image:linear-gradient(to_bottom,black_60%,transparent)]",
        )}
        style={isCut ? { maxHeight: COLLAPSED_HEIGHT } : undefined}
      >
        <div ref={contentRef} className="flow-root [&_pre]:whitespace-pre-wrap">
          {children}
        </div>
      </div>
      {isLong && hasMeasured && (
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={(event) => {
            event.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
          className="font-lora -mx-2 inline-flex min-h-10 cursor-pointer items-center rounded-lg px-2 text-sm font-semibold text-green-200 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-green-200 focus-visible:outline-none"
        >
          {isExpanded ? "Ver menos" : "Ver mais"}
        </button>
      )}
    </div>
  );
}
