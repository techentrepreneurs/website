import { BlurredName, Face } from "./DiscordScene";
import { getPosts, getRooms, roleColor, type Post } from "@/lib/hifi/rooms";
import { getServerFacts } from "@/lib/hifi/serverFacts";
import styles from "./InsideServer.module.css";
import { Words } from "./motion/Words";

const copy = {
  members: {
    title: (count?: string) => count ? `${count} members inside` : "Members inside",
    line: "New members apply to get in.",
  },
  builders: {
    title: (count?: string) => count ? `${count} Builder Channels` : "Builder Channels",
    line: "Opened since 2024, one for each project.",
  },
  updates: {
    title: (count?: string) => count ? `${count} Builder Updates` : "Builder Updates",
    line: "Wins, setbacks and demos posted since 2025.",
  },
};

function Members({ count }: { count?: string }) {
  return (
    <>
      <div className={styles.wall}>
        {["left", "middle", "right", "near", "far"].map((column, c) => (
          <div key={column} className={styles.column}>
            {Array.from({ length: 8 }, (_, row) => (
              <div key={row} className={styles.user}>
                <span><Face n={(c * 5 + row * 3) % 16} /></span>
                <BlurredName n={c + row} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className={styles.count}><span>{count ?? "Members"}</span></div>
    </>
  );
}

/** Builders' own rooms, by name, around the newest one to post. */
function Channels({ names }: { names: string[] }) {
  const [lead, ...rest] = names.length ? names : ["builder-updates", "be-a-builder"];
  const rows = [[0, 1, 2], [3, null, 4], [5, 6, 7]];
  return (
    <div className={styles.tiles}>
      {rows.map((row, r) => (
        <div key={r}>
          {row.map((n, i) => {
            const name = n === null ? lead : rest[n % rest.length];
            return <span key={i} data-lead={n === null || undefined}><b>#</b> {name}</span>;
          })}
        </div>
      ))}
    </div>
  );
}

function Updates({ posts }: { posts: Post[] }) {
  return Array.from({ length: 3 }, (_, i) => {
    const post = posts[i];
    return (
      <div className={styles.update} key={i}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {post ? <img src={post.avatar} width={21} height={21} alt="" loading="lazy" /> : <Face n={i} className={styles.blank} />}
        <div>
          <strong style={post && { color: roleColor(post.author) }}>{post?.author ?? <BlurredName n={i} />}</strong>
          {post?.title ?? <BlurredName n={i + 1} />}
        </div>
      </div>
    );
  });
}

export async function InsideServer() {
  const [facts, groups, posts] = await Promise.all([getServerFacts(), getRooms(), getPosts()]);
  const open = groups.flatMap(({ rooms }) => rooms).filter(({ builder }) => builder).map(({ name }) => name);
  const names = [...new Set([...posts.map(({ channel }) => channel), ...open])];
  const cards = [
    { ...copy.members, count: facts.inside, art: <Members count={facts.inside} /> },
    { ...copy.builders, count: facts.channels, art: <Channels names={names} /> },
    // The hero already shows the newest one.
    { ...copy.updates, count: facts.updates, art: <Updates posts={posts.slice(1)} /> },
  ];

  return (
    <section id="features" className={styles.section}>
      <h2 id="inside" className="ts-h2" data-reveal="words"><Words text="Inside the server" /></h2>
      <div className={styles.cards}>
        {cards.map(({ title, count, line, art }) => (
          <article key={line} className={styles.card} data-reveal="rise">
            <div className={styles.art} aria-hidden="true" data-reveal-stage>
              <div className={styles.scene} data-reveal="settle" data-reveal-delay="140">{art}</div>
            </div>
            <div>
              <h3 className="ts-card-title">{title(count)}</h3>
              <p className="ts-body">{line}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
