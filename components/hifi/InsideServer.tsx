import { Face } from "./DiscordScene";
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

// The pictures that read best this small, laid out so twins never sit near each other.
const WALL = [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 12, 14, 15, 18, 20, 21, 22, 23, 24, 25, 27, 28, 29, 31];

function Members({ count }: { count?: string }) {
  return (
    <>
      <div className={styles.wall}>
        {Array.from({ length: 8 }, (_, strip) => (
          <div key={strip} className={styles.strip}>
            {Array.from({ length: 7 }, (_, row) => <span key={row}><Face n={WALL[(strip * 9 + row * 4) % WALL.length]} /></span>)}
          </div>
        ))}
      </div>
      <div className={styles.count}><span>{count ?? "Members"}</span></div>
    </>
  );
}

/** The builder's room that posted last, raised over its newest message, with two more rooms behind. */
function Channels({ names, post }: { names: string[]; post?: Post }) {
  const [lead = "builder-updates", next = "be-a-builder", far = "main"] = names;
  return (
    <>
      <div className={styles.pill}><b>#</b> {far}</div>
      <div className={styles.pill}><b>#</b> {next}</div>
      <div className={styles.tile}>
        <i />
        <span><b>#</b> {lead}</span>
      </div>
      {post && (
        <div className={styles.message}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.avatar} width={26} height={26} alt="" loading="lazy" />
          <p><strong style={{ color: roleColor(post.author) }}>{post.author}</strong>{post.title}</p>
        </div>
      )}
    </>
  );
}

/** The newest update whole, with the ones before it threaded behind. */
function Updates({ posts }: { posts: Post[] }) {
  return posts.slice(0, 3).map((post, i) => (
    <div className={styles.update} key={post.id}>
      {i === 0 && <p>{post.title}</p>}
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.avatar} width={18} height={18} alt="" loading="lazy" />
        <strong style={{ color: roleColor(post.author) }}>{post.author}</strong>
        <span>#{post.channel}</span>
      </div>
    </div>
  ));
}

export async function InsideServer() {
  const [facts, groups, posts] = await Promise.all([getServerFacts(), getRooms(), getPosts()]);
  const open = groups.flatMap(({ rooms }) => rooms).filter(({ builder }) => builder).map(({ name }) => name);
  const names = [...new Set([...posts.map(({ channel }) => channel), ...open])];
  const cards = [
    { ...copy.members, count: facts.inside, art: <Members count={facts.inside} /> },
    { ...copy.builders, count: facts.channels, art: <Channels names={names} post={posts[0]} /> },
    // The card beside it already shows the newest one.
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
