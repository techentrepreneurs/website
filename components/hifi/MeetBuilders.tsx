import Link from "next/link";
import { getBuilders } from "@/lib/hifi/builders";
import { BuilderAvatar, BuildersCarousel } from "./BuildersCarousel";
import styles from "./Builders.module.css";

export async function MeetBuilders() {
  const builders = await getBuilders();
  if (!builders.length) return null;

  return (
    <section id="builders" className={styles.builders} aria-labelledby="builders-title">
      <div className={styles.heading}>
        <div>
          <h2 className="ts-h3" id="builders-title">Meet the Builders</h2>
          <p className="ts-body">A few of the minds building in public inside Tech Startups.</p>
        </div>
        <Link className={styles.button} href="/directory">Explore Directory</Link>
      </div>
      <BuildersCarousel label="builders">
        {builders.map((builder) => (
          <Link className={styles.card} key={builder.href} href={builder.href} draggable={false}>
            <div className={styles.byline}>
              <BuilderAvatar name={builder.name} src={builder.avatar} />
              <h3 className={`ts-card-title ${styles.author}`} data-long={builder.name.length > 12}>{builder.name}</h3>
            </div>
            <p className="ts-body">{builder.description}</p>
            <div className={styles.since}>
              <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="10" fill="currentColor" />
                <path d="M12 7v5l2.5 2.5" fill="none" stroke="#111" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div>Channel opened<span>{builder.opened}</span></div>
            </div>
          </Link>
        ))}
      </BuildersCarousel>
    </section>
  );
}
