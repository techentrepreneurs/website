"use client";

import { useState, useTransition, type ReactNode } from "react";
import styles from "../archive.module.css";
import { loadPosts } from "./actions";

/** "Show more" for long histories: each click adds the next page of posts. */
export function MorePosts({ channelId, offset, prevMonth, total }: { channelId: string; offset: number; prevMonth: string | null; total: number }) {
  const [pages, setPages] = useState<ReactNode[]>([]);
  const [next, setNext] = useState<number | null>(offset);
  const [month, setMonth] = useState(prevMonth);
  const [pending, start] = useTransition();

  return (
    <>
      {pages}
      {next !== null && (
        <button
          type="button"
          className={styles.more}
          disabled={pending}
          onClick={() =>
            start(async () => {
              const page = await loadPosts(channelId, next, month);
              if (!page) return setNext(null);
              setPages((shown) => [...shown, <div key={next}>{page.node}</div>]);
              setNext(page.next);
              setMonth(page.lastMonth);
            })
          }
        >
          {pending ? "Loading" : `Show more (${total - next})`}
        </button>
      )}
    </>
  );
}
