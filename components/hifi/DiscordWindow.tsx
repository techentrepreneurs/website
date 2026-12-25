import { Fragment } from "react";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getPosts, getRooms, roleColor, shortDate, type Post, type Room } from "@/lib/hifi/rooms";
import { BuilderImage } from "./BuilderImage";
import { getDiscordStats } from "./discordStats";
import { RoomSwitcher } from "./RoomSwitcher";
import { JoinLink } from "./SiteBrand";
import styles from "./DiscordWindow.module.css";

/* The server's Discord window, drawn at Discord's own measurements and filled from the server:
   today's rooms, each open builder's latest update, the live online count. Only staff are named
   in the member list. */

type Stats = Awaited<ReturnType<typeof getDiscordStats>>;

const SPRITE = "/hifi/discord/sprite.svg#";
const FEED = "builder-updates";

export function Glyph({ name }: { name: string }) {
  return <svg className={styles.glyph} viewBox="0 0 24 24" aria-hidden="true"><use href={SPRITE + name} /></svg>;
}

const DRAWN = new Set([
  "1f448", "1f44b", "1f451", "1f46e", "1f477", "1f4ac", "1f4bb", "1f4cd", "1f4dd", "1f4e3",
  "1f525", "1f64b", "1f680", "1f6e0", "1f914", "1f923", "2615", "2764",
]);

/** Discord draws its own emoji on every device; the ones we don't have fall back to the reader's. */
export function Emoji({ char }: { char: string }) {
  const code = char.codePointAt(0)!.toString(16);
  return DRAWN.has(code)
    ? <svg className={styles.emoji} viewBox="0 0 36 36" aria-hidden="true"><use href={`${SPRITE}e${code}`} /></svg>
    : <span className={styles.emoji} aria-hidden="true">{char}</span>;
}

// What each members' room is for. A room without a line here just says how to get in.
const PURPOSE: Record<string, string> = {
  announcements: "News about the server.",
  rules: "How everyone keeps the chat useful.",
  "be-a-builder": "Members ask here for a channel of their own.",
  main: "Talk about what you’re building. Every post gets its own thread.",
  "useful-resources": "Links worth passing on. No self-promotion.",
  "off-topic": "Everything that isn’t startups.",
  memes: "Exactly what it sounds like.",
};

// Folded away to start with, as most people keep them, so the builders' rooms come first.
const FOLDED = /^(voice|other)$/i;

const bare = (room: Room) => room.name.replace(/^-/, "");

function Rail() {
  return (
    <div className={styles.rail} aria-hidden="true">
      <i className={styles.home} />
      <i className={styles.here} />
      {Array.from({ length: 8 }, (_, i) => <i key={i} className={styles.server} style={{ "--n": i } as React.CSSProperties} />)}
      <i className={styles.action}><Glyph name="add" /></i>
      <i className={styles.action}><Glyph name="compass-northwest" /></i>
    </div>
  );
}

function RoomRow({ room, first, unread }: { room: Room; first: boolean; unread: boolean }) {
  const label = <>
    <Glyph name={room.voice ? "speaker-2" : "hash"} />
    {room.emoji && <Emoji char={room.emoji} />}
    <span>{room.name}</span>
  </>;
  if (room.voice) return <div className={styles.room}>{label}</div>;
  return (
    <button
      type="button" role="tab" className={styles.room} data-room={bare(room)} data-unread={unread || undefined}
      id={`room-${bare(room)}`} aria-controls={`pane-${bare(room)}`} aria-selected={first} tabIndex={first ? 0 : -1}
    >
      {label}
    </button>
  );
}

function PaneHeader({ name, emoji }: { name: string; emoji?: string }) {
  return (
    <div className={styles.toolbar}>
      <button type="button" data-back="" className={styles.back} aria-label="Back to the room list"><Glyph name="arrow-left" /></button>
      <Glyph name="hash" />
      <b>{emoji && <Emoji char={emoji} />}{name}</b>
    </div>
  );
}

function Picture({ image, alt }: { image: Post["images"][number]; alt: string }) {
  return (
    <div className={styles.picture} style={{ aspectRatio: image.ratio }}>
      <BuilderImage src={image.src} alt={alt} width={550} height={Math.round(550 / image.ratio)} />
    </div>
  );
}

/** One of the bot's own cards in #builder-updates, with its button into the builder's room. */
function Card({ post }: { post: Post }) {
  return (
    <article className={styles.message}>
      <i className={styles.bot} />
      <div>
        <p className={styles.author}>Verify Bot <em>APP</em> <time dateTime={post.date}>{shortDate(post.date)}</time></p>
        <div className={styles.embed}>
          <p className={styles.from}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.avatar} alt="" width={24} height={24} loading="lazy" />{post.author}
          </p>
          <h3>{post.title}</h3>
          <ul>{post.points.slice(0, 3).map((point) => <li key={point}>{point}</li>)}</ul>
          <small>AI summary of post by {post.author} in #{post.channel}</small>
        </div>
        <button type="button" className={styles.view} data-room={post.channel}><Emoji char="📝" />View Post</button>
      </div>
    </article>
  );
}

function Message({ post }: { post: Post }) {
  return (
    <article className={styles.message}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.avatar} src={post.avatar} alt="" width={40} height={40} loading="lazy" />
      <div>
        <p className={styles.author} style={{ color: roleColor(post.author) }}>{post.author} <time dateTime={post.date}>{shortDate(post.date)}</time></p>
        <div className={styles.words}>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            disallowedElements={["img"]}
            components={{
              h1: ({ children }) => <h3>{children}</h3>,
              h2: ({ children }) => <h4>{children}</h4>,
              h3: ({ children }) => <h5>{children}</h5>,
              a: ({ children }) => <span className={styles.link}>{children}</span>,
            }}
          >
            {post.body}
          </ReactMarkdown>
          {post.images.slice(0, 1).map((image) => <Picture key={image.src} image={image} alt={`From ${post.author}’s update: ${post.title}`} />)}
        </div>
        <button type="button" className={styles.view} data-room={FEED}><Emoji char="👈" />All Updates</button>
      </div>
    </article>
  );
}

function DayLine({ date }: { date: string }) {
  return (
    <div className={styles.day}>
      {new Date(date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}
    </div>
  );
}

function Pane({ room, posts, first }: { room: Room; posts: Post[]; first: boolean }) {
  const name = bare(room);
  const post = posts.find((candidate) => candidate.room === room.id);
  const feed = name === FEED && posts.length > 0;
  return (
    <section
      role="tabpanel" className={styles.pane} data-pane={name} id={`pane-${name}`} aria-labelledby={`room-${name}`}
      tabIndex={-1} hidden={!first}
    >
      <PaneHeader name={room.name} emoji={room.emoji} />
      {feed ? (
        <div className={`${styles.log} ${styles.feed}`}>
          {posts.slice(0, 4).map((each) => <Card key={each.id} post={each} />)}
        </div>
      ) : post ? (
        <div className={styles.log} tabIndex={0} role="group" aria-label={`${post.author}’s update`}>
          <DayLine date={post.date} />
          <Message post={post} />
        </div>
      ) : (
        <div className={styles.locked}>
          <i><Glyph name={room.builder ? "hash" : "lock-closed"} /></i>
          <h3>{room.builder ? `Welcome to #${name}` : `#${name} is for members`}</h3>
          <p>{room.builder ? "This builder’s updates go here." : PURPOSE[name]}</p>
          {!room.builder && <JoinLink />}
        </div>
      )}
    </section>
  );
}

const STAFF = [
  { role: "Admin", emoji: "👑", people: [["Jonathan"], ["Marco"]] },
  { role: "Mods", emoji: "🛠️", people: [["Alper", "GoodWatch"], ["Will", "DoThisTask.AI"], ["Lost", "Artasaka"]] },
];

function Members({ stats }: { stats: Stats }) {
  return (
    <div className={styles.members} aria-hidden="true">
      {STAFF.map(({ role, emoji, people }) => (
        <Fragment key={role}>
          <div className={styles.role}><Emoji char={emoji} />{role}</div>
          {people.map(([name, project]) => (
            <div key={name} className={styles.member} data-role={role}>
              <Image src={`/hifi/discord/${name.toLowerCase()}.webp`} width={32} height={32} alt="" unoptimized />
              <span>{name}{project && <small>{project}</small>}</span>
            </div>
          ))}
        </Fragment>
      ))}
      <div className={styles.role}>Online{stats && <span>{stats.online.toLocaleString("en-US")}</span>}</div>
      {/* Everyone else stays unnamed, the way people blur a screenshot before sharing it. */}
      {[72, 104, 58, 88, 120, 66, 96, 80, 110, 62, 90].map((width, i) => (
        <div key={i} className={styles.member}>
          <i className={styles.face} style={{ "--n": i } as React.CSSProperties} />
          <b style={{ "--w": width } as React.CSSProperties} />
        </div>
      ))}
    </div>
  );
}

export async function DiscordWindow() {
  const [stats, groups, posts] = await Promise.all([getDiscordStats(), getRooms(), getPosts()]);
  const rooms = groups.flatMap((group) => group.rooms).filter((room) => !room.voice);
  const start = rooms.find((room) => bare(room) === FEED) ?? rooms[0];
  const written = new Set(posts.map((post) => post.room));

  return (
    <div className={styles.window}>
      <div className={styles.titlebar} aria-hidden="true">
        <i />Tech Startups
        <span><Glyph name="mail-inbox" /><Glyph name="question-circle" /><u /><u /><u /></span>
      </div>
      <div className={styles.status} aria-hidden="true">
        9:41
        <svg viewBox="0 0 66 12" fill="currentColor">
          <path d="M0 8.4q0-.6.6-.6h1.8q.6 0 .6.6v2.4q0 .6-.6.6H.6q-.6 0-.6-.6Zm4.6-2q0-.6.6-.6H7q.6 0 .6.6v4.4q0 .6-.6.6H5.200q-.6 0-.6-.6Zm4.600-2.500q0-.6.6-.6h1.800q.6 0 .6.6v6.900q0 .6-.6.6H9.800q-.6 0-.6-.6Zm4.600-2.600q0-.6.6-.6h1.800q.6 0 .6.6v9.500q0 .6-.6.6h-1.800q-.6 0-.6-.6ZM21 4q7.500-6 15 0l-1.500 1.700q-6-4.700-12 0Zm2.500 2.900q5-3.900 10 0L32 8.600q-3.500-2.600-7 0Zm2.600 2.900q2.400-1.800 4.800 0l-2.400 2Z" />
          <rect x="41.500" y=".5" width="21" height="11" rx="3.300" fill="none" stroke="currentColor" opacity=".45" />
          <rect x="43" y="2" width="18" height="8" rx="2" />
          <path opacity=".5" d="M64 4q1.700 2 0 4z" />
        </svg>
      </div>
      <RoomSwitcher className={styles.deck}>
        <div className={styles.side}>
          <Rail />
          <div className={styles.channels}>
            <div className={styles.server_name}><i />Tech Startups<Glyph name="chevron-down" /></div>
            <div className={styles.tools} aria-hidden="true">
              {stats && <p>{stats.online.toLocaleString("en-US")} Online</p>}
              <span><Glyph name="search" />Search</span><span><Glyph name="person-add" /></span><span><Glyph name="calendar-ltr" /></span>
            </div>
            <div className={styles.rooms} role="tablist" aria-orientation="vertical" aria-label="Rooms in the server">
              {groups.map((group) => (
                <Fragment key={group.name}>
                  {/* For the pointer only: arrow keys walk through every room and unfold as they go. */}
                  {group.name && <button type="button" className={styles.category} data-fold="" tabIndex={-1} aria-hidden="true">{group.name}<Glyph name="chevron-down" /></button>}
                  <div role="presentation" hidden={FOLDED.test(group.name)}>
                    {group.rooms.map((room) => (
                      <RoomRow key={room.id} room={room} first={room === start} unread={written.has(room.id)} />
                    ))}
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
          <div className={styles.profile} aria-hidden="true">
            <i /><span>You<small>Online</small></span><Glyph name="mic" /><Glyph name="headphones" /><Glyph name="settings" />
          </div>
          <div className={styles.tabs} aria-hidden="true">
            <span><Glyph name="home" />Home</span><span><Glyph name="alert" />Notifications</span><span><i />You</span>
          </div>
        </div>
        <div className={styles.chat}>
          <div className={styles.icons} aria-hidden="true">
            <Glyph name="comment-multiple" /><Glyph name="alert" /><Glyph name="pin" /><Glyph name="people" />
            <span>Search<Glyph name="search" /></span>
          </div>
          {rooms.map((room) => <Pane key={room.id} room={room} posts={posts} first={room === start} />)}
          <div className={styles.composer} aria-hidden="true"><span>You’re in preview mode. </span>Join this server to start chatting.</div>
        </div>
        <Members stats={stats} />
      </RoomSwitcher>
    </div>
  );
}
