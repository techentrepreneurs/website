"use client";

import Image from "next/image";
import { useState } from "react";

interface ImageProps {
  src: string | null;
  name: string;
}

function Mark({ src, name, size, className }: ImageProps & { size: number; className: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return Array.from(name.trim())[0]?.toUpperCase();

  return (
    <Image
      src={src}
      alt=""
      unoptimized
      width={size}
      height={size}
      className={className}
      onError={() => setFailed(true)}
    />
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
      <Mark {...props} size={icon} className="size-[72%] object-scale-down" />
    </span>
  );
}

export function AuthorAvatar({ size = 44, ...props }: ImageProps & { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-full bg-white/10 font-medium tracking-[-0.04em] text-white/85"
      style={{ width: size, height: size, fontSize: size * 0.44 }}
    >
      <Mark {...props} size={size} className="rounded-full object-cover" />
    </span>
  );
}
