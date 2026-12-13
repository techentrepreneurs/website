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
    for (const card of row.children) observer.observe(card);
    row.addEventListener("scroll", measure);
    return () => {
      row.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, []);

  function advance(direction: number) {
    const row = track.current!;
    const card = Array.from(row.children).find((item) => item.clientWidth > 0);
    if (!card) return;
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
          if (row.scrollWidth <= row.clientWidth) return;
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
              <path fill="currentColor" d="m13.586 12l-4.95-4.95c-.574-.654-.22-1.707.707-1.707c.278 0 .503.114.707.293l5.657 5.657c.179.204.293.429.293.707s-.114.503-.293.707l-5.657 5.657c-.339.298-.8.394-1.207.159c-.588-.34-.629-1.092-.207-1.573Z"/>
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}

type ImageProps = { src: string; alt: string; width: number; height: number };

// Failed cards leave the row rather than displaying a placeholder. Check images
// that finished loading before React attached the error handler as well.
export function BuilderImage(props: ImageProps) {
  const [failed, setFailed] = useState(false);
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const img = image.current;
    if (img?.complete && !img.naturalWidth) setFailed(true);
  }, []);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={props.alt} ref={image} loading="lazy" hidden={failed} onError={() => setFailed(true)} />
  );
}

export function BuilderAvatar({ src }: { src: string }) {
  return (
    <span className={styles.avatar}>
      <BuilderImage src={src} alt="" width={50} height={51} />
    </span>
  );
}
