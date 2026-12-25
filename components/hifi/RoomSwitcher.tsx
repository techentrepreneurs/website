"use client";

import type { KeyboardEvent, MouseEvent, ReactNode } from "react";

/* Opens rooms in the drawn Discord window. Everything inside is rendered on the server; this only
   shows the chosen pane, the way Discord does. On a phone the list and the chat sit side by side
   in a sideways scroller, so choosing a room also slides to the chat. */

/** Unfolds the room's category and brings its row into the list, without moving the page. */
function reveal(tab: HTMLElement) {
  tab.parentElement!.hidden = false;
  const list = tab.closest("[role=tablist]")!, row = tab.getBoundingClientRect(), box = list.getBoundingClientRect();
  const margin = row.height * 1.5;
  list.scrollTop += Math.min(0, row.top - margin - box.top) + Math.max(0, row.bottom + margin - box.bottom);
}

function open(window: HTMLElement, room: string) {
  for (const tab of window.querySelectorAll<HTMLElement>("[role=tab]")) {
    const chosen = tab.dataset.room === room;
    tab.ariaSelected = String(chosen);
    tab.tabIndex = chosen ? 0 : -1;
    if (chosen) reveal(tab);
  }
  for (const pane of window.querySelectorAll<HTMLElement>("[role=tabpanel]")) pane.hidden = pane.dataset.pane !== room;
  const feed = window.querySelector<HTMLElement>("[data-feed]");
  if (feed) { delete feed.dataset.scrolled; feed.scrollTop = 0; }
}

function slide(window: HTMLElement, to: "list" | "chat") {
  if (window.scrollWidth - window.clientWidth < 2) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ left: to === "list" ? 0 : window.scrollWidth, behavior: calm ? "auto" : "smooth" });
}

function click({ target, currentTarget }: MouseEvent<HTMLElement>) {
  const button = (target as Element).closest<HTMLElement>("[data-room], [data-back], [data-fold]");
  if (!button) return;
  currentTarget.dataset.used = "";
  if ("fold" in button.dataset) {
    const rooms = button.nextElementSibling as HTMLElement;
    rooms.hidden = !rooms.hidden;
    return;
  }
  if (!button.dataset.room) return slide(currentTarget, "list");
  open(currentTarget, button.dataset.room);
  // A button inside a card disappears with its room, so focus moves on to the room it opened.
  if (button.role !== "tab") currentTarget.querySelector<HTMLElement>("[role=tabpanel]:not([hidden])")?.focus({ preventScroll: true });
  slide(currentTarget, "chat");
}

function key(event: KeyboardEvent<HTMLElement>) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  const from = event.target as HTMLElement;
  if (!step || from.role !== "tab") return;
  event.preventDefault();
  const tabs = [...event.currentTarget.querySelectorAll<HTMLElement>("[role=tab]")];
  const next = tabs[(tabs.indexOf(from) + step + tabs.length) % tabs.length];
  open(event.currentTarget, next.dataset.room!);
  next.focus({ preventScroll: true });
}

/** The feed opens on whole messages; a pointer or a tab into it lets the older ones in,
    before the browser decides what a scroll there should move. */
function unroll({ target }: { target: EventTarget }) {
  const feed = (target as Element).closest<HTMLElement>("[data-feed]");
  if (!feed || "scrolled" in feed.dataset) return;
  feed.dataset.scrolled = "";
  feed.scrollLeft = 0;
  if (target instanceof HTMLButtonElement) target.scrollIntoView({ block: "nearest" });
}

export function RoomSwitcher({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className={className} onClick={click} onKeyDown={key} onPointerOver={unroll} onFocus={unroll}>
      {children}
    </div>
  );
}
