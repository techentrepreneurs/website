"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Builders.module.css";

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
