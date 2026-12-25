"use client";

import { useEffect, useState } from "react";

function timeAgo(date: string) {
  const minutes = Math.floor((Date.now() - Date.parse(date)) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return minutes + "m ago";
  if (minutes < 1440) return Math.floor(minutes / 60) + "h ago";
  const days = Math.floor(minutes / 1440);
  return days < 14 ? days + "d ago" : Math.floor(days / 7) + "w ago";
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
