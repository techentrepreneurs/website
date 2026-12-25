"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

interface ImageProps {
  src: string | null;
  name: string;
  /** Load at once: a row that scrolls sideways would otherwise bring people in blank. */
  eager?: boolean;
  /** Show the initial until the picture arrives, so the circle is never empty. */
  standIn?: boolean;
}

function Mark({ src, name, eager, standIn, size, className }: ImageProps & { size: number; className: string }) {
  const [state, setState] = useState<"loading" | "shown" | "failed">("loading");
  const image = useRef<HTMLImageElement>(null);
  // A picture can arrive or fail before React is listening.
  useEffect(() => {
    if (image.current?.complete) setState(image.current.naturalWidth ? "shown" : "failed");
  }, []);
  const initial = Array.from(name.trim())[0]?.toUpperCase();
  if (!src || state === "failed") return initial;

  return (
    <>
      {standIn && state === "loading" && <span className="[grid-area:1/1]">{initial}</span>}
      <Image
        ref={image}
        src={src}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "low" : undefined}
        alt=""
        unoptimized
        width={size}
        height={size}
        className={className}
        onLoad={() => setState("shown")}
        onError={() => setState("failed")}
      />
    </>
  );
}

export function CompanyFavicon({ size = 56, ...props }: ImageProps & { size?: number }) {
  const icon = Math.round(size * 0.72);

  return (
    <span
      aria-hidden="true"
      className="grid grid-cols-1 grid-rows-1 shrink-0 place-items-center border border-white/[0.07] bg-white/[0.06] font-medium tracking-[-0.05em]"
      style={{ width: size, height: size, borderRadius: size * 0.28, fontSize: size * 0.45 }}
    >
      <Mark {...props} standIn size={icon} className="relative size-[72%] object-scale-down [grid-area:1/1]" />
    </span>
  );
}

/** One quiet colour a person, so people without a picture still tell apart. */
const hue = (name: string) => Array.from(name).reduce((sum, letter, i) => (sum + letter.codePointAt(0)! * (i + 3) * 47) % 360, 0);

export function AuthorAvatar({ size = 44, ...props }: ImageProps & { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-full font-medium tracking-[-0.04em] text-white/90 shadow-[inset_0_1px_0_rgb(255_255_255/.12)]"
      style={{
        width: size, height: size, fontSize: size * 0.42,
        background: `linear-gradient(145deg, hsl(${hue(props.name)} 26% 38%), hsl(${hue(props.name)} 30% 19%))`,
      }}
    >
      <Mark {...props} standIn size={size} className="relative rounded-full object-cover [grid-area:1/1]" />
    </span>
  );
}
