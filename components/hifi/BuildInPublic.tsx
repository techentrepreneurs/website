import { getInvite, getOnlineCount } from "@/lib/hifi/buildersDiscord";
import shared from "./Builders.module.css";
import styles from "./BuildInPublic.module.css";

function Art({ file, width, height = width }: { file: string; width: number; height?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt="" width={width} height={height} loading="lazy" src={"/hifi/builders/" + file + ".webp"} />
  );
}

function ReactionPill() {
  return (
    <div className={styles.reaction}>
      <Art file="content-creator-icon" width={20} height={15} />3
    </div>
  );
}

function ThreadCard() {
  return (
    <div className={styles.thread}>
      <strong>Alper the Content Creator</strong>
      <div>
        <Art file="idan-avatar" width={13} />
        <b>idan</b>
        <span>I would definitely watch that man.</span>
        <span>2h ago</span>
      </div>
    </div>
  );
}

function MessageBubble() {
  return (
    <div className={styles.bubble}>
      <Art file="alper-avatar" width={37} />
      <div>
        <strong>Alper</strong>
        <p>If I would start a Youtube channel to talk about technical challenges, database benchmarks etc.- would you be interested to check it out?</p>
        <ReactionPill />
        <ThreadCard />
      </div>
    </div>
  );
}

function ChannelTiles() {
  const channels = [
    ["main-chat", "M12 3a9 9 0 1 1-4.1 17L3 21l1-4.9A9 9 0 0 1 12 3Z"],
    ["tech-startups", "M23 1c0 7-1 12-7 15v5l-5 3-1-6-4-4-6-1 3-5h5C11 2 16 1 23 1ZM15 6a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM2 17l5 5-6 1Z"],
    ["hackathon", "M3 3h18v18H3zM6 8l4 4-4 4h3l4-4-4-4zm7 7v2h5v-2z"],
    ["useful-resources", "M4 4a2 2 0 0 1 2-2h7v6a1 1 0 0 0 1 1h6v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM15 2l5 5h-5Z"],
  ];
  return (
    <div className={styles.channels}>
      {channels.map(([name, path]) => (
        <div key={name}>
          <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd"><path d={path} /></svg>
          <span># {name}</span>
        </div>
      ))}
    </div>
  );
}

function OnlinePill({ count }: { count: number | null }) {
  return (
    <div className={styles.online}>
      <span>{count === null ? "Online members" : <><strong>{count.toLocaleString("en-US")}</strong> online<span> members</span></>}</span>
    </div>
  );
}

function MemberRow({ avatar, name }: { avatar: string; name: string }) {
  return (
    <div className={styles.member}>
      <span><Art file={"member-avatar-" + avatar} width={44} /></span>
      <span>{name}</span>
    </div>
  );
}

export async function BuildInPublic() {
  const invite = await getInvite();
  const count = await getOnlineCount(invite);
  return (
    <section className={styles.band} aria-labelledby="build-title">
      <div className={styles.frame}>
        <div className={styles.heading}>
          <h2 id="build-title" className="ts-display">Build in public.<br />With people who actually get it.</h2>
          <a href={invite} className={shared.button} target="_blank" rel="noopener noreferrer">Join now</a>
        </div>
        <div className={styles.window}>
          <Art file="discord-sidebar" width={52} height={356} />
          <div aria-hidden="true">
            <MessageBubble />
            <ChannelTiles />
          </div>
          <div className={styles.members}>
            <OnlinePill count={count} />
            <div aria-hidden="true">
              {/* Names from the designer's Discord illustrations, not a live roster. */}
              <MemberRow avatar="main" name="Mark" />
              <MemberRow avatar="variant1" name="Ivan" />
              <MemberRow avatar="variant2" name="Igor" />
              <MemberRow avatar="variant3" name="Paul" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
