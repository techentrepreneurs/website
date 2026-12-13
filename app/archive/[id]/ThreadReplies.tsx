"use client";

import { useState, useTransition, type ReactNode } from "react";
import styles from "../archive.module.css";
import { loadThread } from "./actions";

interface Props {
  channelId: string;
  threadId: string;
  skip: number;
  label: string;
  children: ReactNode;
}

/** A thread's summary row; its replies are fetched the first time it opens. */
export function ThreadReplies({ channelId, threadId, skip, label, children }: Props) {
  const [replies, setReplies] = useState<ReactNode>(null);
  const [pending, start] = useTransition();

  return (
    <details
      className={styles.thread}
      onToggle={(event) => {
        if (!event.currentTarget.open || replies || pending) return;
        start(async () => setReplies(await loadThread(channelId, threadId, skip)));
      }}
    >
      <summary>
        {children}
        {label}
        <svg className={styles.chevron} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      {replies ?? <div className={styles.loading} role="status">Loading replies</div>}
    </details>
  );
}
