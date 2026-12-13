"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./Hero.module.css";

export function HeroMotion({ children }: { children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = panel.current!;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");

    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" || window.scrollY > window.innerHeight) return;
      element.style.setProperty("--yaw", `${(event.clientX / innerWidth - 0.5) * 3.2}deg`);
      element.style.setProperty("--pitch", `${1 - event.clientY / innerHeight * 2}deg`);
    }

    // Write only when the whole-pixel drift changes: past the hero it stays at 30px, so a
    // scroll further down the page no longer restyles the panel on every event.
    let drift = -1;
    function scroll() {
      const next = Math.round(Math.min(1, scrollY / innerHeight) * 30);
      if (next === drift) return;
      drift = next;
      element.style.setProperty("--drift", `${next}px`);
    }

    function reset() {
      element.style.removeProperty("--yaw");
      element.style.removeProperty("--pitch");
    }

    function stop() {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
      document.documentElement.removeEventListener("pointerleave", reset);
    }

    function sync() {
      if (!motion.matches) return stop();
      window.addEventListener("pointermove", move);
      window.addEventListener("scroll", scroll, { passive: true });
      document.documentElement.addEventListener("pointerleave", reset);
    }

    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return <div ref={panel} className={styles.motion}>{children}</div>;
}
