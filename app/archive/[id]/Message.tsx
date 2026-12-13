import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AuthorAvatar } from "@/components/CompanyFavicon";
import { discordMarkup } from "@/app/company/[slug]/discordMarkup";
import company from "@/app/company/[slug]/company.module.css";
import type { ArchiveMessage, ArchivePerson } from "@/lib/archive/data";
import styles from "../archive.module.css";
import { dayLabel, fileUrl, keepLineBreaks, size } from "../format";

interface Props {
  message: ArchiveMessage;
  people: Record<string, ArchivePerson>;
  labels: Record<string, string>;
  reply?: boolean;
}

function Text({ text, labels }: { text: string; labels: Record<string, string> }) {
  return (
    <div className={company.content}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[discordMarkup, labels]]}
        components={{
          h1: ({ children }) => <h3>{children}</h3>,
          h2: ({ children }) => <h3>{children}</h3>,
          a: ({ children, href }) => <a href={href} target="_blank" rel="noopener noreferrer nofollow">{children}</a>,
        }}
      >
        {keepLineBreaks(text)}
      </ReactMarkdown>
    </div>
  );
}

function Body({ message, labels }: { message: ArchiveMessage; labels: Record<string, string> }) {
  const images = message.files.filter((f) => f.type === "image");
  const others = message.files.filter((f) => f.type !== "image");
  return (
    <>
      {message.replyTo && (
        <p className={styles.replyTo}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M6 4 2 8l4 4M2 8h7a5 5 0 0 1 5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <strong>{message.replyTo.author}</strong> {message.replyTo.snippet}
        </p>
      )}
      {message.content && <Text text={message.content} labels={labels} />}
      {message.forwarded && (
        <blockquote className={styles.forwarded}>
          <span>Forwarded</span>
          <Text text={message.forwarded} labels={labels} />
        </blockquote>
      )}
      {images.length > 0 && (
        <div className={styles.images} data-count={Math.min(images.length, 4)}>
          {images.map((image) => (
            <a key={image.key} href={fileUrl(image.key)} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={fileUrl(image.key)} alt={image.alt ?? ""} width={image.width} height={image.height} loading="lazy" />
            </a>
          ))}
        </div>
      )}
      {others.map((file) =>
        file.type === "video" ? (
          <video key={file.key} className={styles.video} src={fileUrl(file.key)} controls preload="none" />
        ) : (
          <a key={file.key} className={styles.file} href={fileUrl(file.key)} target="_blank" rel="noopener noreferrer">
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M11.5 2.5H5.5a1.5 1.5 0 0 0-1.5 1.5v12a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5V7l-4.5-4.5Zm0 0V7H16" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
            <span>{file.name}</span>
            <small>{size(file.size)}</small>
          </a>
        )
      )}
      {message.stickers.map((key) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={key} className={styles.sticker} src={fileUrl(key)} alt="Sticker" width={120} height={120} loading="lazy" />
      ))}
      {message.embeds.map((embed, i) => (
        <div key={i} className={styles.embed}>
          <div>
            {embed.provider && <small>{embed.provider}</small>}
            {embed.title && (embed.url ? <a href={embed.url} target="_blank" rel="noopener noreferrer nofollow">{embed.title}</a> : <strong>{embed.title}</strong>)}
            {embed.description && <p>{embed.description}</p>}
            {embed.fields.map((field) => (
              <p key={field.name}><strong>{field.name}</strong> {field.value}</p>
            ))}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {embed.image && <img src={fileUrl(embed.image)} alt="" loading="lazy" />}
        </div>
      ))}
      {message.reactions.length > 0 && (
        <ul className={styles.reactions} aria-label="Reactions">
          {message.reactions.map((reaction) => (
            <li key={reaction.label} title={reaction.label}>
              {reaction.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={fileUrl(reaction.image)} alt={reaction.label} width={16} height={16} />
              ) : reaction.label}
              <span>{reaction.count}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function Message({ message, people, labels, reply = false }: Props) {
  const author = people[message.author];
  const avatar = author?.avatar ? fileUrl(author.avatar) : null;
  const name = author?.name ?? "Former member";
  const header = (
    <header>
      <AuthorAvatar src={avatar} name={name} />
      <p>{name}</p>
      <time dateTime={message.at}>
        {dayLabel(message.at)}
        {message.edited && <span> · edited</span>}
      </time>
      {message.pinned && (
        <svg className={styles.pin} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-label="Pinned">
          <path d="M10 2 14 6l-2.5 1L9 9.5 9.5 13 3 6.5 6.5 7 9 4.5 10 2ZM2 14l4-4" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      )}
    </header>
  );

  if (reply) {
    return (
      <article className={styles.reply}>
        {header}
        <Body message={message} labels={labels} />
      </article>
    );
  }

  const thread = message.thread;
  return (
    <article className={`${company.post} ${author?.bot ? styles.bot : ""}`}>
      {header}
      <Body message={message} labels={labels} />
      {thread && (
        <details className={styles.thread}>
          <summary>
            <span className={styles.faces} aria-hidden="true">
              {[...new Set(thread.messages.map((m) => m.author))].slice(0, 3).map((id) => (
                <AuthorAvatar key={id} src={people[id]?.avatar ? fileUrl(people[id].avatar!) : null} name={people[id]?.name ?? "?"} />
              ))}
            </span>
            {thread.messages.length} {thread.messages.length === 1 ? "reply" : "replies"}
            <svg className={styles.chevron} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
          <div className={styles.replies}>
            {thread.messages.map((m) => (
              <Message key={m.id} message={m} people={people} labels={labels} reply />
            ))}
          </div>
        </details>
      )}
    </article>
  );
}
