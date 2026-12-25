import { Carousel } from "./Carousel";
import Link from "next/link";
import { getBuilders } from "@/lib/hifi/builders";
import { BuilderAvatar } from "./BuilderImage";
import styles from "./Builders.module.css";
import { Words } from "./motion/Words";

export async function MeetBuilders() {
  const builders = await getBuilders();
  if (!builders.length) return null;

  return (
    <section id="builders" className={styles.builders} aria-labelledby="builders-title">
      <div className={styles.heading}>
        <div>
          <h2 className="ts-h3" id="builders-title" data-reveal="words"><Words text="Meet the Builders" /></h2>
          <p className="ts-body" data-reveal="lift" data-reveal-delay="200">A few of the minds building in public inside Tech Startups.</p>
        </div>
        <Link className={styles.button} href="/directory" data-reveal="lift" data-reveal-delay="300">Explore Directory</Link>
      </div>
      <Carousel label="builders">
        {builders.map((builder) => (
          <Link className={styles.card} key={builder.name + builder.description} href={builder.href} draggable={false} data-reveal="rise">
            <div className={styles.byline}>
              <BuilderAvatar src={builder.avatar} />
              <h3 className={`ts-card-title ${styles.author}`} data-long={builder.name.length > 12}>{builder.name}</h3>
            </div>
            <p className="ts-body">{builder.description}</p>
            <div className={styles.since}>
              <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M17 3.34a10 10 0 1 1-14.995 8.984L2 12l.005-.324A10 10 0 0 1 17 3.34M12 6a1 1 0 0 0-.993.883L11 7v5l.009.131a1 1 0 0 0 .197.477l.087.1l3 3l.094.082a1 1 0 0 0 1.226 0l.094-.083l.083-.094a1 1 0 0 0 0-1.226l-.083-.094L13 11.585V7l-.007-.117A1 1 0 0 0 12 6"/>
              </svg>
              <div>Channel opened<span>{builder.opened}</span></div>
            </div>
          </Link>
        ))}
      </Carousel>
    </section>
  );
}
