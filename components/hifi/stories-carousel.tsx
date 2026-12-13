"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./SuccessStories.module.css";

export function StoryCarousel({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  function measure() {
    const el = track.current!;
    setAtStart(el.scrollLeft <= 1);
    setAtEnd(el.scrollWidth - el.clientWidth - el.scrollLeft <= 1);
  }

  useEffect(() => {
    const observer = new ResizeObserver(measure);
    observer.observe(track.current!);
    return () => observer.disconnect();
  }, [children]);

  function move(direction: number) {
    const el = track.current!;
    const cards = Array.from(el.children, (card) => (card as HTMLElement).offsetLeft);
    if (direction < 0) cards.reverse();
    const left = cards.find((x) => direction * (x - el.scrollLeft) > 1);
    if (left !== undefined) el.scrollTo({ left });
  }

  return (
    <>
      <div
        ref={track}
        className={styles.track}
        data-end={atEnd}
        tabIndex={0}
        role="group"
        aria-label="Success stories"
        onScroll={measure}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        {children}
      </div>
      <div className={styles.controls}>
        {["Previous", "Next"].map((label, i) => (
          <button
            key={label}
            type="button"
            aria-label={`${label} story`}
            disabled={i === 0 ? atStart : atEnd}
            onClick={() => move(i === 0 ? -1 : 1)}
          >
            <svg width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden="true">
              <path
                d="m1.2 1.35 5.65 5.65-5.65 5.65"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ))}
      </div>
    </>
  );
}
