"use client";

import { useEffect, useState } from "react";
import styles from "./Builders.module.css";

function timeAgo(date: string) {
  const minutes = Math.floor((Date.now() - Date.parse(date)) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return minutes + "m ago";
  if (minutes < 1440) return Math.floor(minutes / 60) + "h ago";
  return Math.floor(minutes / 1440) + "d ago";
}

export function UpdateTime({ date }: { date: string }) {
  const [label, setLabel] = useState<string>();
  useEffect(() => {
    const update = () => setLabel(timeAgo(date));
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, [date]);

  return (
    <time dateTime={date}>
      {label ?? new Date(date).toLocaleDateString("en-US", {
        month: "short", day: "numeric", timeZone: "UTC",
      })}
    </time>
  );
}

type PanelProps = { image: string | null; excerpt: string; title: string };

export function UpdatePanel({ image, excerpt, title }: PanelProps) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={styles.panel}>
      {image && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={title} width="442" height="210" loading="lazy"
          ref={(img) => { if (img?.complete && !img.naturalWidth) setFailed(true); }}
          onError={() => setFailed(true)}
        />
      ) : (
        <p>{excerpt}</p>
      )}
    </div>
  );
}
