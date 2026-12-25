"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";

// Hides itself when the picture is gone, including one that failed before hydration.
export function BuilderImage(props: ComponentProps<"img"> & { alt: string }) {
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
