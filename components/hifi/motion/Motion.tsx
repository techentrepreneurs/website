"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/* Site-wide motion, started only when the <head> gate turned it on (see gate.ts).

   1. Smooth wheel scrolling: Lenis, the library behind Framer's "Smooth Scroll", at the
      settings measured on Framer sites (lerp 0.1: one wheel notch glides ~100px over
      ~0.8s). Touch, keyboard and scrollbar dragging stay native. Same-page anchor links
      glide to their target and still land on its scroll-margin-top.
   2. Reveals: every [data-reveal] element starts in its "before" pose (motion.css) and
      arrives once, when it comes into view. A [data-reveal-group] reveals its children
      together, one after another in reading order. */

const REVEAL_TIME = 1400; // the longest transition in motion.css, for clean-up

let current: Lenis | undefined;
/** The page's smooth scroller, when it is running (for code that scrolls the page itself). */
export const smoothScroller = () => current;

function sameDocumentHash(link: HTMLAnchorElement) {
  if (!link.hash || link.target || link.hasAttribute("download")) return null;
  const url = new URL(link.href);
  if (url.origin !== location.origin || url.pathname !== location.pathname) return null;
  return document.getElementById(decodeURIComponent(url.hash.slice(1)));
}

// A panel that scrolls on its own in the wheel's direction keeps that wheel natively: the
// privacy page's contents for up and down, a carousel or wide table for a sideways trackpad
// swipe. (Lenis's allowNestedScroll does this too, but it also caught vertical wheels over
// the carousels, stalling the page and then jumping it in native steps.)
let sideways = false;
function noteWheel(event: WheelEvent) {
  sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
}

const roomAcross = (node: HTMLElement) => node.scrollWidth - node.clientWidth > 1;
const roomDown = (node: HTMLElement) => node.scrollHeight - node.clientHeight > 1;

function scrollsOnItsOwn(node: HTMLElement) {
  // A carousel is only ever a sideways scroller, even while its cards rise into place and
  // briefly overhang its bottom edge (which makes it scrollable downwards for a moment).
  if (sideways ? !roomAcross(node) : !roomDown(node) || roomAcross(node)) return false;
  const overflow = getComputedStyle(node)[sideways ? "overflowX" : "overflowY"];
  return overflow === "auto" || overflow === "scroll";
}

// Phones and tablets scroll natively (Lenis leaves touch alone), so they skip Lenis and its
// per-frame loop and listeners entirely; their anchor links still glide.
const touchFirst = () => matchMedia("(hover: none) and (pointer: coarse)").matches;

function startSmoothScroll() {
  const lenis = touchFirst() ? undefined : new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    syncTouch: false,
    autoRaf: true,
    autoToggle: true,
    stopInertiaOnNavigate: true,
    prevent: scrollsOnItsOwn,
  });
  current = lenis;
  // Capture runs before Lenis hears the wheel, so prevent() knows the gesture's direction.
  if (lenis) window.addEventListener("wheel", noteWheel, { capture: true, passive: true });

  function onClick(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element | null)?.closest?.("a[href]");
    if (!(link instanceof HTMLAnchorElement)) return;
    const target = sameDocumentHash(link);
    if (!target) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    // A native jump would move focus to a focusable target (the skip link's <main tabindex=-1>).
    const focus = () => target.hasAttribute("tabindex") && target.focus({ preventScroll: true });
    if (!lenis) {
      target.scrollIntoView({ behavior: "smooth" });
      focus();
      return;
    }
    // A link picked from the open phone menu arrives while Lenis is still stopped: the menu has
    // just unlocked the page, and Lenis restarts a frame or two later (autoToggle waits for the
    // root's overflow transition). Its restart resets any glide already under way, so wait for it.
    let frames = 0;
    const glide = () => {
      if (lenis.isStopped && frames++ < 30) return void requestAnimationFrame(glide);
      // Start from where the page really is: a native scroll in this same frame (focus moving
      // the page, the keyboard) has not reached Lenis yet.
      lenis.scrollTo(window.scrollY, { immediate: true, force: true });
      const distance = Math.abs(target.getBoundingClientRect().top);
      lenis.scrollTo(target, { duration: Math.min(1.6, 0.9 + distance / 8000), force: true });
      focus();
    };
    glide();
  }
  document.addEventListener("click", onClick);

  return () => {
    document.removeEventListener("click", onClick);
    window.removeEventListener("wheel", noteWheel, { capture: true });
    lenis?.destroy();
    if (current === lenis) current = undefined;
  };
}

function startReveals() {
  const root = document.documentElement;
  const timers = new Set<number>();

  function show(element: HTMLElement, delay: number) {
    element.style.setProperty("--rd", `${delay}ms`);
    element.dataset.in = "";
    // Hand the element back to its own styles (hover transitions and the like) once it has arrived.
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      element.removeAttribute("data-reveal");
      element.removeAttribute("data-in");
      element.style.removeProperty("--rd");
    }, delay + REVEAL_TIME + 100);
    timers.add(timer);
  }

  const delayOf = (element: HTMLElement) => Number(element.dataset.revealDelay ?? 0);

  function reveal(entries: IntersectionObserverEntry[]) {
    const arriving = entries
      .filter((entry) => entry.isIntersecting)
      .map((entry) => entry.target as HTMLElement)
      .sort((a, b) => {
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        return Math.abs(ra.top - rb.top) > 24 ? ra.top - rb.top : ra.left - rb.left;
      });

    // A carousel card brings the reveals nested inside it along, each after its own delay.
    function arrive(element: HTMLElement, delay: number) {
      show(element, delay);
      for (const inner of element.querySelectorAll<HTMLElement>("[data-reveal]")) {
        show(inner, delay + delayOf(inner));
      }
    }

    arriving.forEach((target, order) => {
      observer.unobserve(target);
      // Things that come into view together (a row of cards) arrive one after another.
      const base = delayOf(target) + Math.min(order, 4) * 80;
      if (!target.hasAttribute("data-reveal-group")) return show(target, base);

      // A carousel: the cards in view arrive in turn; the ones still off to the side arrive
      // with the last, so a swipe never meets an empty slot.
      let turn = 0;
      for (const item of target.children) {
        if (!(item instanceof HTMLElement) || !item.hasAttribute("data-reveal")) continue;
        const box = item.getBoundingClientRect();
        arrive(item, base + turn * 90);
        if (box.right > 0 && box.left < innerWidth) turn++;
      }
    });
  }

  const observer = new IntersectionObserver(reveal, { rootMargin: "0px 0px -8% 0px" });
  const watched = new WeakSet<Element>();
  function watch(scope: ParentNode) {
    for (const element of scope.querySelectorAll<HTMLElement>("[data-reveal-group], [data-reveal]")) {
      if (watched.has(element) || element.hasAttribute("data-in")) continue;
      // A carousel's cards arrive with their carousel; everything else on its own cue.
      if (element.parentElement?.closest("[data-reveal-group]")) continue;
      watched.add(element);
      observer.observe(element);
    }
  }
  watch(document);
  // Late arrivals (carousel arrows that appear on resize, streamed sections) are watched too.
  let pending = 0;
  const mutations = new MutationObserver(() => {
    if (pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      watch(document);
    });
  });
  mutations.observe(document.body, { childList: true, subtree: true });

  // Tells the <head> gate the runtime is alive; anything already in view arrives on the
  // observer's first callback, straight from its hidden start pose.
  root.classList.add("ts-ready");

  return () => {
    mutations.disconnect();
    cancelAnimationFrame(pending);
    observer.disconnect();
    timers.forEach(clearTimeout);
  };
}

const motionOn = () => document.documentElement.classList.contains("ts-motion");

export function Motion() {
  const pathname = usePathname();

  // Each page's reveals, including pages reached by client-side navigation.
  useEffect(() => (motionOn() ? startReveals() : undefined), [pathname]);

  useEffect(() => {
    if (!motionOn()) return;
    let stopScroll: (() => void) | undefined = startSmoothScroll();

    // Turning on "reduce motion" mid-visit: motion.css drops every reveal, and the wheel goes native.
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      stopScroll?.();
      stopScroll = reduce.matches ? undefined : startSmoothScroll();
    };
    reduce.addEventListener("change", onChange);

    return () => {
      reduce.removeEventListener("change", onChange);
      stopScroll?.();
    };
  }, []);

  return null;
}
