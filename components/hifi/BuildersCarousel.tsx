"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./Builders.module.css";

type CarouselProps = {
  label: string;
  children: ReactNode;
};

export function BuildersCarousel({ label, children }: CarouselProps) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef({ start: 0, left: 0, moved: false });
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const row = track.current!;
    const measure = () => {
      setAtStart(row.scrollLeft <= 1);
      setAtEnd(row.scrollWidth - row.clientWidth - row.scrollLeft <= 1);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    row.addEventListener("scroll", measure);
    return () => {
      row.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, []);

  function advance(direction: number) {
    const row = track.current!;
    const card = row.querySelector(":scope > :not([aria-hidden])")!;
    const pitch = card.getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap);
    const current = row.scrollLeft / pitch;
    const next = direction > 0 ? Math.floor(current + 0.01) + 1 : Math.ceil(current - 0.01) - 1;
    row.scrollTo({ left: next * pitch });
  }

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={track}
        className={styles.track}
        data-end={atEnd}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            advance(event.key === "ArrowRight" ? 1 : -1);
          }
        }}
        onDragStart={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          drag.current = { start: event.clientX, left: event.currentTarget.scrollLeft, moved: false };
        }}
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse" || event.buttons !== 1) return;
          const row = event.currentTarget;
          const delta = drag.current.start - event.clientX;
          if (!drag.current.moved) {
            if (Math.abs(delta) < 5) return;
            row.setPointerCapture(event.pointerId);
            drag.current.moved = true;
            row.dataset.dragging = "true";
          }
          row.scrollLeft = drag.current.left + delta;
        }}
        onLostPointerCapture={(event) => {
          const row = event.currentTarget;
          if (!row.dataset.dragging) return;
          delete row.dataset.dragging;
          row.scrollTo({ left: row.scrollLeft });
        }}
        onClickCapture={(event) => {
          if (drag.current.moved && event.detail) event.preventDefault();
        }}
      >
        {children}
      </div>
      <div className={styles.arrows}>
        {[-1, 1].map((direction) => (
          <button
            type="button"
            key={direction}
            aria-label={(direction < 0 ? "Previous " : "Next ") + label}
            disabled={direction < 0 ? atStart : atEnd}
            onClick={() => advance(direction)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9.25 6.5 5.5 5.5-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}

export function BuilderAvatar({ name, src }: { name: string; src: string | null }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={styles.avatar} aria-hidden="true">
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="lazy" width="50" height="51"
          ref={(img) => { if (img?.complete && !img.naturalWidth) setFailed(true); }}
          onError={() => setFailed(true)}
        />
      ) : (name.match(/[\p{L}\d]/u)?.[0] ?? Array.from(name)[0])?.toUpperCase()}
    </span>
  );
}
