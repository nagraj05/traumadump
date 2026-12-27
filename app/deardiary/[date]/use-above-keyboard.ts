import { useEffect, type RefObject } from "react";

/**
 * Keeps a bar at the bottom of the screen above the on-screen keyboard. iPhones lay the
 * keyboard over the page without resizing it, so its height is passed on as --keyboard.
 */
export function useAboveKeyboard(bar: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const place = () => {
      // Zooming in shrinks the viewport too, and that is not a keyboard.
      const covered =
        viewport.scale > 1.01 ? 0 : window.innerHeight - viewport.height - viewport.offsetTop;
      bar.current?.style.setProperty("--keyboard", `${Math.max(0, Math.round(covered))}px`);
    };
    place();
    viewport.addEventListener("resize", place);
    viewport.addEventListener("scroll", place);
    return () => {
      viewport.removeEventListener("resize", place);
      viewport.removeEventListener("scroll", place);
    };
  }, [bar]);
}
