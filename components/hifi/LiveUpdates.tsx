import Link from "next/link";
import { Carousel } from "./Carousel";
import { getLiveUpdates, type LiveUpdate } from "@/lib/hifi/builders";
import { AuthorAvatar } from "../CompanyFavicon";
import { BuilderImage } from "./BuilderImage";
import { Byline } from "./Byline";
import { UpdateTime } from "./LiveUpdatesCard";
import styles from "./Builders.module.css";
import { Words } from "./motion/Words";

/** A post without a picture: the builder's own words take the picture's place. */
function Post({ title, excerpt }: Pick<LiveUpdate, "title" | "excerpt">) {
  return (
    <div className={styles.words}>
      <h3 className="ts-card-title" data-long={title.length > 85 || undefined}>{title}</h3>
      <div className={styles.excerpt}>
        <div>{excerpt.map(({ kind, text }, i) => <p key={i} data-kind={kind}>{text}</p>)}</div>
      </div>
      <span className={styles.read}>Read update <span aria-hidden="true">→</span></span>
    </div>
  );
}

export async function LiveUpdates() {
  const updates = await getLiveUpdates();
  if (!updates.length) return null;

  return (
    <section id="updates" className={styles.updates} aria-labelledby="updates-title">
      <div className={styles.heading}>
        <h2 id="updates-title" className="ts-h2" data-reveal="words"><span><Words text="Live Builders Updates" /></span></h2>
        <p className="ts-body" data-reveal="lift" data-reveal-delay="200">Real posts. Live progress.</p>
      </div>
      {/* Newest first: the wheel opens on the latest post, with the oldest peeking on the left. */}
      <Carousel label="builder updates">
        {updates.map(({ project, date, title, excerpt, picture }) => (
          <article key={project.slug} className={styles.post} data-reveal="rise">
            <Link
              className={styles.card}
              href={`/company/${project.slug}`}
              aria-label={`${project.builder.name}, ${project.name}: ${title}`}
              draggable={false}
            >
              <div className={styles.byline}>
                <AuthorAvatar eager size={50} src={project.builder.avatar} name={project.builder.name} />
                <Byline name={project.builder.name} project={project.name} />
                <UpdateTime date={date} />
              </div>
              {picture && (
                <div className={styles.picture}>
                  <h3 className={`ts-body ${styles.title}`}>{title}</h3>
                  {picture.ratio && picture.ratio > 1.5 && excerpt.length > 0 && (
                    <p>{excerpt[0].text.split(/(?<=[.!?])\s/)[0]}</p>
                  )}
                  <div className={styles.panel}>
                    <BuilderImage src={picture.src} alt="" width={442} height={226} />
                  </div>
                </div>
              )}
              <Post title={title} excerpt={excerpt} />
            </Link>
          </article>
        ))}
      </Carousel>
    </section>
  );
}
