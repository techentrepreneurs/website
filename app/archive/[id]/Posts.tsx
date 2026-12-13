import type { ArchiveMessage, ArchivePerson } from "@/lib/archive/data";
import styles from "../archive.module.css";
import { monthLabel } from "../format";
import { Message } from "./Message";

export const PAGE = 40;

interface Props {
  channelId: string;
  messages: ArchiveMessage[];
  people: Record<string, ArchivePerson>;
  labels: Record<string, string>;
  /** The last post shown before these, so a month that continues gets no second heading. */
  prevMonth: string | null;
}

export function Posts({ channelId, messages, people, labels, prevMonth }: Props) {
  const months: { label: string; messages: ArchiveMessage[] }[] = [];
  let last = prevMonth ? monthLabel(prevMonth) : null;
  for (const message of messages) {
    const label = monthLabel(message.at);
    if (label !== last) months.push({ label, messages: [] });
    else if (!months.length) months.push({ label: "", messages: [] });
    months.at(-1)!.messages.push(message);
    last = label;
  }
  return months.map((group, i) => (
    <section key={`${group.label}-${i}`} aria-label={group.label || undefined}>
      {group.label && <h2 className={styles.month}>{group.label}</h2>}
      {group.messages.map((message) => (
        <Message key={message.id} channelId={channelId} message={message} people={people} labels={labels} />
      ))}
    </section>
  ));
}
