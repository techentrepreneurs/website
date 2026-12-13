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

    function scroll() {
      element.style.setProperty("--drift", `${Math.min(1, scrollY / innerHeight) * 14}px`);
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
