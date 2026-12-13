"use server";

import { canRead } from "@/lib/archive/access";
import { getCompany, getThread } from "@/lib/archive/data";
import styles from "../archive.module.css";
import { Message } from "./Message";
import { Posts, PAGE } from "./Posts";

/** A thread's replies, rendered on the server when the visitor opens it. */
export async function loadThread(id: string, threadId: string, skip: number) {
  if (!(await canRead())) return null;
  const thread = await getThread(id, threadId);
  if (!thread) return null;
  return (
    <div className={styles.replies}>
      {thread.messages.slice(skip).map((m) => (
        <Message key={m.id} channelId={id} message={m} people={thread.people} labels={thread.labels} reply />
      ))}
    </div>
  );
}

/** The next page of a company's posts. */
export async function loadPosts(id: string, offset: number, prevMonth: string | null) {
  if (!(await canRead())) return null;
  const detail = await getCompany(id);
  if (!detail) return null;
  const slice = detail.messages.slice(offset, offset + PAGE);
  const next = offset + PAGE < detail.messages.length ? offset + PAGE : null;
  return {
    node: <Posts channelId={id} messages={slice} people={detail.people} labels={detail.labels} prevMonth={prevMonth} />,
    next,
    lastMonth: slice.length ? slice.at(-1)!.at : prevMonth,
  };
}
