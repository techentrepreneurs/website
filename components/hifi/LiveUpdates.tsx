import type { CSSProperties } from "react";
import { Carousel } from "./Carousel";
import { getLiveUpdates } from "@/lib/hifi/builders";
import { env } from "@/lib/env";
import { BuilderAvatar, BuilderImage } from "./BuilderImage";
import { UpdateTime } from "./LiveUpdatesCard";
import styles from "./Builders.module.css";
import { Words } from "./motion/Words";

// The image frame's inner shape on wide screens and on phones (Builders.module.css .panel).
const FRAMES = { wide: 442 / 210, narrow: 244 / 187 };

/** "whole" when filling the frame would cut off more than a tenth of the image. */
function fit(ratio: number | null, frame: number) {
  if (!ratio) return undefined;
  return 1 - Math.min(ratio, frame) / Math.max(ratio, frame) > 0.1 ? "whole" : undefined;
}

export async function LiveUpdates() {
  const updates = await getLiveUpdates();
  if (!updates.length) return null;

  function card(post: (typeof updates)[number]) {
    return (
      <article key={post.image} className={styles.post} data-reveal="rise">
        <a
          className={styles.card}
          href={post.company ?? env.NEXT_PUBLIC_DISCORD_URL}
          target={post.company ? undefined : "_blank"}
          rel={post.company ? undefined : "noopener noreferrer"}
          draggable={false}
        >
          <div className={styles.byline}>
            <BuilderAvatar src={post.avatar} />
            <span className={`ts-card-title ${styles.author}`} data-long={post.name.length > 20}>{post.name}</span>
            <UpdateTime date={post.date} />
          </div>
          <h3 className="ts-body">{post.title}</h3>
          <div
            className={styles.panel}
            data-focus={post.focus}
            data-wide={fit(post.ratio, FRAMES.wide)}
            data-narrow={fit(post.ratio, FRAMES.narrow)}
            style={post.ratio ? { "--ratio": post.ratio } as CSSProperties : undefined}
          >
            <BuilderImage src={post.image} alt={post.title} width={442} height={210} />
          </div>
        </a>
      </article>
    );
  }

  return (
    <section id="updates" className={styles.updates} aria-labelledby="updates-title">
      <div className={styles.heading}>
        <h2 id="updates-title" className="ts-h2" data-reveal="words"><span><Words text="Live Builders Updates" /></span></h2>
        <p className="ts-body" data-reveal="lift" data-reveal-delay="200">Real posts. Live progress.</p>
      </div>
      {/* Newest first: the wheel opens on the latest post, with the oldest peeking on the left. */}
      <Carousel label="builder updates">
        {updates.map((post) => card(post))}
      </Carousel>
    </section>
  );
}
