"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./company.module.css";

/** A long post opens on its first screenful, so the page reads as a log. The whole post stays in the page. */
export function Fold({ children, label }: { children: ReactNode; label: string }) {
  const body = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(true);

  useEffect(() => {
    const element = body.current!;
    const measure = () => {
      const hidden = element.scrollHeight - element.clientHeight;
      setLong(hidden > 0);
      // Nobody should have to ask for the last two lines.
      if (hidden > 0 && hidden < 90) setOpen(true);
    };
    if (open) return;
    const observer = new ResizeObserver(measure);
    observer.observe(element.firstElementChild!);
    observer.observe(element);
    return () => observer.disconnect();
  }, [open]);

  return (
    <>
      <div
        ref={body}
        className={styles.fold}
        data-folded={!open || undefined}
        data-long={(!open && long) || undefined}
        // A link reached with the Tab key, or a match found with Ctrl+F, is never left under the fold.
        onFocusCapture={() => long && setOpen(true)}
      >
        {children}
      </div>
      {!open && long && (
        <button type="button" className={styles.more} aria-label={`Read more of ${label}`} onClick={() => setOpen(true)}>
          Read more
        </button>
      )}
    </>
  );
}
