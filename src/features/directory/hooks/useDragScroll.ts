import { useRef } from "react";

/**
 * Handlers for a horizontal chip row. Fingers scroll it natively; a mouse
 * wheel scrolls it sideways and a mouse drags it, and the click that ends a
 * drag must not pick a chip.
 */
export function useDragScroll<T extends HTMLElement>() {
  const drag = useRef<{
    startX: number;
    startScroll: number;
    moved: boolean;
  } | null>(null);

  return {
    onWheel: (event: React.WheelEvent<T>) => {
      if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        event.currentTarget.scrollLeft += event.deltaY;
      }
    },
    onPointerDown: (event: React.PointerEvent<T>) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      drag.current = {
        startX: event.clientX,
        startScroll: event.currentTarget.scrollLeft,
        moved: false,
      };
    },
    onPointerMove: (event: React.PointerEvent<T>) => {
      const current = drag.current;
      if (!current) return;
      const distance = event.clientX - current.startX;
      if (!current.moved && Math.abs(distance) < 5) return;
      if (!current.moved) {
        current.moved = true;
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      event.currentTarget.scrollLeft = current.startScroll - distance;
    },
    onPointerUp: () => {
      if (!drag.current?.moved) drag.current = null;
    },
    onClickCapture: (event: React.MouseEvent<T>) => {
      if (drag.current?.moved) {
        event.preventDefault();
        event.stopPropagation();
      }
      drag.current = null;
    },
  };
}
