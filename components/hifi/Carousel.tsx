"use client";

import {
  Children, cloneElement, isValidElement, useEffect, useLayoutEffect, useRef, useState,
  type ReactElement, type ReactNode,
} from "react";
import styles from "./Builders.module.css";

/* A looping wheel. The row bleeds to both screen edges; the active card sits on the content
   rail with its neighbours showing beyond it on either side, from the first paint on.

   The cards render three times over: copies before, the real cards, copies after. Copies
   are aria-hidden and inert, so a screen reader and the Tab key meet each card once. When a
   scroll settles off the real cards, the row jumps by exactly one set's width, which lands
   on an identical card, so the wheel never ends.

   Before hydration only the last copy before shows, pulled left by one card: the wheel
   already reads as mid-turn in the server's HTML. Hydration swaps to the full row and moves
   the scroll so the view stays put, before the next paint. */

const CARDS_PER_SIDE = 8;

type CarouselProps = {
  label: string;
  focusable?: boolean;
  children: ReactNode;
};

type Card = ReactElement<Record<string, unknown>>;

function measure(row: HTMLDivElement) {
  const cards = Array.from(row.children) as HTMLElement[];
  const real = cards.filter((card) => !card.dataset.clone);
  const index = real.findIndex((card) => card.offsetWidth > 0);
  if (index < 0) return null;
  const after = cards.filter((card) => card.dataset.clone === "after");
  const box = row.getBoundingClientRect();
  const start = parseFloat(getComputedStyle(row).paddingLeft);
  // The scroll position that puts a card on the rail.
  const snapOf = (card: HTMLElement) => row.scrollLeft + card.getBoundingClientRect().left - box.left - start;
  const first = real[index];
  const base = snapOf(first);
  const set = after[index] ? snapOf(after[index]) - base : 0;
  const pitch = first.offsetWidth + parseFloat(getComputedStyle(row).columnGap || "0");
  return { base, set, pitch, count: set ? Math.round(set / pitch) : real.length };
}

export function Carousel({ label, children, focusable }: CarouselProps) {
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef({ start: 0, left: 0, moved: false });
  const target = useRef<number | null>(null);
  // The real card on the rail, counted from the first.
  const active = useRef(0);
  const touching = useRef(false);
  const [looping, setLooping] = useState(false);

  const items = Children.toArray(children).filter(isValidElement) as Card[];
  const loop = items.length > 1;
  const copies = loop ? Math.ceil(CARDS_PER_SIDE / items.length) : 0;
  const copy = (side: "before" | "after", round: number) =>
    items.map((item, i) => cloneElement(item, {
      key: `${side}${round}-${item.key ?? i}`,
      "aria-hidden": true,
      inert: true,
      "data-clone": side,
      "data-peek": side === "before" && round === copies - 1 && i === items.length - 1 ? "" : undefined,
    }));

  /** Brings the scroll back onto the real cards (same view), and returns where it landed. */
  function settle(row: HTMLDivElement) {
    const m = measure(row);
    if (!m || !m.set || row.scrollWidth <= row.clientWidth) return m;
    let shift = 0;
    while (row.scrollLeft + shift < m.base - m.pitch / 2) shift += m.set;
    while (row.scrollLeft + shift >= m.base + m.set - m.pitch / 2) shift -= m.set;
    if (shift) {
      row.scrollTo({ left: row.scrollLeft + shift, behavior: "instant" });
      if (target.current !== null) target.current += Math.round(shift / m.pitch);
    }
    return m;
  }

  // Hydration: show the whole wheel and keep the first real card on the rail.
  useLayoutEffect(() => {
    if (loop) setLooping(true);
  }, [loop]);

  useLayoutEffect(() => {
    const row = track.current!;
    if (!looping) return;
    const m = measure(row);
    if (m) row.scrollTo({ left: m.base, behavior: "instant" });
  }, [looping]);

  useEffect(() => {
    const row = track.current!;
    if (!looping) return;
    let timer = 0;
    const rest = () => {
      window.clearTimeout(timer);
      if (touching.current || row.dataset.dragging) return;
      target.current = null;
      const m = settle(row);
      if (m?.count) {
        const index = Math.round((row.scrollLeft - m.base) / m.pitch);
        active.current = ((index % m.count) + m.count) % m.count;
      }
    };
    const later = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(rest, 160);
    };
    // Where scrollend exists, wait for it: a busy page can pause scroll events mid-glide.
    // Safari has none yet, so there a quiet moment after the last scroll event stands in.
    const native = "onscrollend" in window;
    const onScroll = () => {
      if (!native) later();
    };
    const onTouch = (event: TouchEvent) => {
      touching.current = event.type === "touchstart";
      if (!touching.current && !native) later();
    };
    // After any change of size (the window, late styles or fonts), the same card goes back
    // on the rail. A resize mid-glide or under a finger waits for it to land.
    const observer = new ResizeObserver(() => {
      if (target.current !== null || touching.current || row.dataset.dragging) return later();
      const m = measure(row);
      if (m) row.scrollTo({ left: m.base + active.current * m.pitch, behavior: "instant" });
    });
    observer.observe(row);
    const first = row.querySelector<HTMLElement>(":scope > :not([data-clone])");
    if (first) observer.observe(first);
    row.addEventListener("scroll", onScroll, { passive: true });
    row.addEventListener("scrollend", rest);
    row.addEventListener("touchstart", onTouch, { passive: true });
    row.addEventListener("touchend", onTouch, { passive: true });
    row.addEventListener("touchcancel", onTouch, { passive: true });
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      row.removeEventListener("scroll", onScroll);
      row.removeEventListener("scrollend", rest);
      row.removeEventListener("touchstart", onTouch);
      row.removeEventListener("touchend", onTouch);
      row.removeEventListener("touchcancel", onTouch);
    };
  }, [looping]);

  function advance(direction: number) {
    const row = track.current!;
    const m = settle(row);
    if (!m) return;
    // Quick presses add up: each one moves on from where the last was heading.
    const from = target.current ?? Math.round((row.scrollLeft - m.base) / m.pitch);
    target.current = from + direction;
    row.scrollTo({ left: m.base + target.current * m.pitch });
  }

  return (
    <>
      <div
        ref={track}
        role="group"
        aria-label={label}
        aria-roledescription={loop ? "carousel" : undefined}
        tabIndex={focusable && loop ? 0 : undefined}
        className={styles.track}
        data-loop={looping || undefined}
        data-reveal-group=""
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            const direction = event.key === "ArrowRight" ? 1 : -1;
            // Enter must open the card brought into view, not the one that just scrolled away.
            if (event.target instanceof HTMLAnchorElement) {
              const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>("a:not([inert], [inert] a)"));
              const at = links.indexOf(event.target);
              if (at >= 0) {
                const next = at + direction;
                const link = links[(next + links.length) % links.length];
                link.focus({ preventScroll: true });
                link.scrollIntoView({ block: "nearest", inline: "start", behavior: links[next] ? "auto" : "instant" });
                return;
              }
            }
            advance(direction);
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
            target.current = null;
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
        {loop && Array.from({ length: copies }, (_, round) => copy("before", round))}
        {items}
        {loop && Array.from({ length: copies }, (_, round) => copy("after", round))}
      </div>
      {loop && <div className={styles.arrows} data-reveal="lift" data-reveal-delay="350">
        {[-1, 1].map((direction) => (
          <button
            type="button"
            key={direction}
            aria-label={(direction < 0 ? "Previous " : "Next ") + label}
            onClick={() => advance(direction)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="m13.586 12l-4.95-4.95c-.574-.654-.22-1.707.707-1.707c.278 0 .503.114.707.293l5.657 5.657c.179.204.293.429.293.707s-.114.503-.293.707l-5.657 5.657c-.339.298-.8.394-1.207.159c-.588-.34-.629-1.092-.207-1.573Z"/>
            </svg>
          </button>
        ))}
      </div>}
    </>
  );
}
