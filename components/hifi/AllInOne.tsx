import Image from "next/image";
import { getDiscordStats } from "./discordStats";
import { ServerRail } from "./DiscordScene";
import styles from "./AllInOne.module.css";
import { Words } from "./motion/Words";

function Connections() {
  return (
    <svg className={styles.lines} viewBox="0 0 1093 194" preserveAspectRatio="none" aria-hidden="true" fill="none" data-reveal="draw">
      <defs>
        <linearGradient id="inside-side">
          <stop offset=".31" stopColor="white" stopOpacity=".06" />
          <stop offset=".5" stopColor="white" stopOpacity=".445" />
          <stop offset=".69" stopColor="white" stopOpacity=".06" />
        </linearGradient>
        <linearGradient id="inside-centre" x2="0" y2="1">
          <stop offset=".21" stopColor="white" stopOpacity=".06" />
          <stop offset=".38" stopColor="white" stopOpacity=".445" />
          <stop offset=".55" stopColor="white" stopOpacity=".06" />
        </linearGradient>
      </defs>
      <g stroke="url(#inside-side)">
        <path pathLength={1} d="M164 0v44a31 31 0 0 0 31 31h271a31 31 0 0 1 31 31v88" />
        <path pathLength={1} d="M929 0v42a31 31 0 0 1-31 31H627a31 31 0 0 0-31 31v90" />
      </g>
      <path pathLength={1} d="M546 0l1 194" stroke="url(#inside-centre)" style={{ "--draw-at": "350ms" } as React.CSSProperties} />
    </svg>
  );
}

const selected = "alperortac";
const channels = [
  ["", "📣-announcements"],
  ["Welcome", "👮-rules"],
  ["Builders", "👷-builder-updates", "🙋-be-a-builder"],
  ["Companies", selected, "leadsignalflow", "conversatrait", "hunt", "sparkle"],
  ["Companies-2", "hellobox", "seams", "lansy", "adronis", "pigeon"],
  ["General", "💬-main", "📍-useful-resources"],
  ["Other", "🤔-off-topic", "🤣-memes"],
  ["Voice", "☕ chill lounge", "💻 work / study room"],
];

const icons = {
  hash: "M10 3 6 21M18 3l-4 18M4 9h17M3 15h17",
  voice: "M3 9h4l5-5v16l-5-5H3Zm13-1q4 4 0 8m3-11q7 7 0 14",
  down: "m6 9 6 6 6-6",
  search: "M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6",
  members: "M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 20v-1q0-5 8-5t8 5v1Zm15-16q6 3 0 7m2 3q4 1 3 6",
  add: "M5 12h14M12 5v14",
  bell: "M3 17h18l-2-4V9a7 7 0 1 0-14 0v4Zm7 3q2 3 4 0",
  pin: "m13 3 8 8-2 1-2-1-4 5 1 3-9-9 3 1 5-4-1-2ZM3 21l6-6",
  inbox: "M2 13 5 4h14l3 9v7H2Zm0 0h6l1 3h6l1-3h6",
  calendar: "M3 5h18v16H3ZM3 10h18M8 3v4m8-4v4",
  gift: "M2 9h20v4H2Zm2 4v8h16v-8M12 21V9c-12 0-6-12 0 0 6-12 12 0 0 0",
  smile: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 9v1m8-1v1m-8 4q4 5 8 0",
  mic: "M9 5a3 3 0 1 1 6 0v6a3 3 0 1 1-6 0ZM5 10a7 7 0 0 0 14 0m-7 7v4M9 21h6",
  headphones: "M3 16v-4a9 9 0 0 1 18 0v4M3 14h4v6H3Zm14 0h4v6h-4Z",
  compass: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 16l2-6 6-2-2 6Z",
};

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  );
}

function Servers() {
  return (
    <div className={styles.servers}>
      <ServerRail styles={styles} />
      <div className={styles.rocket} />
      <div className={styles.code} />
      <div className={styles.folder} />
      <div className={styles.chat} />
      <div className={styles.folder} />
      <div><Icon name="add" /></div>
      <div><Icon name="compass" /></div>
    </div>
  );
}

type Stats = Awaited<ReturnType<typeof getDiscordStats>>;

function Channels({ stats }: { stats: Stats }) {
  return (
    <div className={styles.channels}>
      <div className={styles.serverName}>Tech Startups <Icon name="down" /></div>
      <div className={styles.mobile}>
        {stats && <div className={styles.totals}>{stats.members} Members <span>{stats.online.toLocaleString("en-US")} Online</span></div>}
        <div className={styles.tools}>
          <span><Icon name="search" />Search</span>
          <span><Icon name="members" /></span>
          <span><Icon name="calendar" /></span>
        </div>
      </div>
      <div className={styles.groups}>
        {channels.map(([group, ...names]) => (
          <div key={group}>
            {group && <div className={styles.category}>{group}<Icon name="down" /></div>}
            {names.map((name) => (
              <div key={name} className={name === selected ? styles.selected : styles.channel}>
                <Icon name={group === "Voice" ? "voice" : "hash"} />{name}
                {name === selected && <Icon name="members" />}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Avatar({ name }: { name: string }) {
  return name === "Alper"
    ? <Image className={styles.avatar} src="/hifi/hero/alper.webp" width={33} height={33} alt="" unoptimized />
    : <span className={styles.avatar} />;
}

function Members({ stats }: { stats: Stats }) {
  return (
    <div className={styles.members}>
      <div className={styles.role}>👑 Admin</div>
      {["Jonathan", "Marco"].map(name => (
        <div key={name} className={styles.admin}><Avatar name={name} />{name}</div>
      ))}
      <div className={styles.role}>🛠️ Mods</div>
      {[["Alper", "GoodWatch"], ["Will", "DoThisTask.AI"], ["Lost", "Artasaka"]].map(([name, project]) => (
        <div key={name} className={styles.mod}>
          <Avatar name={name} /><span>{name}<small>{project}</small></span>
        </div>
      ))}
      <div className={styles.role}>{stats ? `Online  ${stats.online.toLocaleString("en-US")}` : "Members"}</div>
      {Array.from({ length: 11 }, (_, i) => (
        <div key={i} className={styles.user}><Avatar name="User" />User</div>
      ))}
    </div>
  );
}

// Alper's public GoodWatch update, with his original spelling and formatting.
function Conversation() {
  return (
    <div className={styles.conversation}>
      <div className={styles.toolbar}>
        <Icon name="hash" /><b>{selected}</b>
        <Icon name="bell" /><Icon name="pin" /><Icon name="members" />
        <span>Search<Icon name="search" /></span>
      </div>
      <div className={styles.date}>December 15, 2026</div>
      <div className={styles.post}>
        <Avatar name="Alper" />
        <div className={styles.copy}>
          <div className={styles.author}>Alper <small>12/15/2026</small></div>
          <b>I am really proud</b>
          <strong>I has almost been 4 years since I started with GoodWatch.</strong>
          <p>March 2023: I had dozens of failed side projects before I started and swore to myself to release whatever i&apos;ll have coded the next weekend. That forced me to focus on the essentials. And it worked.</p>
          <p>Fast forward to today, the website and community are still evolving and growing.</p>
          <b>A community without a community</b>
          <p>I never bothered added interactions between users, like comments or following each other.</p>
          <strong>That changed today</strong>
          <p>More and more users use Goodwatch, they use the official ChatGPT and Claude plugins to quickly bring their library into their account and I frequently receive great feedback.</p>
          <p>That made me realize that I want to enable everyone to connect to each other more easily.</p>
          <b>Taste Twins</b>
          <p>You can now find other users that have the most similar taste to yours.</p>
          <p>It shows you titles that they loved but you haven&apos;t watched yet. This is a simple version of collaborative filtering and is a very effective way of getting recommendations.</p>
          <b>Achivements</b>
          <p>Earn badges for using the app. Helps with finding awesome features you didn&apos;t even know existed.</p>
          <strong>Oh, and watch that last clip I added, the new start page is really cool!</strong>
          <p>More to come, as always.</p>
        </div>
      </div>
      <div className={styles.composer}>
        <Icon name="add" /><span>Message #{selected}</span><Icon name="gift" /><b>GIF</b><Icon name="smile" />
      </div>
    </div>
  );
}

export async function AllInOne() {
  const stats = await getDiscordStats();
  return (
    <section id="allinone" className={styles.section} data-reveal-stage>
      <Connections />
      <div className={styles.light} aria-hidden="true" data-light />
      <h2 className="ts-h2" data-reveal="words"><Words text="All in One Place." /></h2>
      <div className={styles.frame} data-reveal="window" aria-hidden="true">
        <div className={styles.window}>
          <div className={styles.titlebar}>Tech Startups<Icon name="inbox" /></div>
          <div className={styles.statusBar}>
            9:41
            <svg viewBox="0 0 64 12" fill="currentColor">
              <path d="M0 8h3v4H0zm4-2h3v6H4zm4-3h3v9H8zm4-2h3v11h-3zM20 4q8-7 16 0l-2 2q-6-5-12 0zm3 3q5-5 10 0l-2 2q-3-3-6 0zm3 3q2-2 4 0l-2 2z" />
              <rect x="41" y="1" width="20" height="10" rx="3" stroke="currentColor" fill="none" />
              <rect x="42.5" y="2.5" width="17" height="7" rx="1.5" />
              <path d="M63 4q2 2 0 4z" />
            </svg>
          </div>
          <Servers />
          <Channels stats={stats} />
          <div className={styles.profile}>
            <Avatar name="User" />User<Icon name="mic" /><Icon name="headphones" /><span>⚙</span>
          </div>
          <Conversation />
          <Members stats={stats} />
          <div className={styles.tabs}>
            <span><Icon name="inbox" />Home</span>
            <span><Icon name="bell" />Notifications</span>
            <span><Avatar name="User" />You</span>
          </div>
        </div>
      </div>
    </section>
  );
}
