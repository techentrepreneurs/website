import { Fragment } from "react";

/**
 * A heading's words as separate spans so they can arrive one after another
 * (the per-word blur reveal Framer sites use). Plain text with no motion:
 * spaces and line breaks stay real text, so layout, wrapping and copy are unchanged.
 */
export function Words({ text, from = 0 }: { text: string; from?: number }) {
  let index = from;
  return text.split(/(\s+)/).map((part, i) =>
    part.trim() === "" ? (
      <Fragment key={i}>{part}</Fragment>
    ) : (
      <span key={i} className="tsw" style={{ "--w": index++ } as React.CSSProperties}>
        {part}
      </span>
    ),
  );
}
