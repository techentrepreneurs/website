import { Carousel } from "./Carousel";
import { Activity, month } from "@/app/company/[slug]/Activity";
import Link from "next/link";
import { getBuilders } from "@/lib/hifi/builders";
import { AuthorAvatar } from "../CompanyFavicon";
import { Byline } from "./Byline";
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
        {builders.map(({ id, slug, name, line, builder, updates, opened, latest, monthly }) => (
          <Link className={styles.card} key={id} href={`/company/${slug}`} draggable={false} data-reveal="rise">
            <div className={styles.byline}>
              <AuthorAvatar size={50} src={builder.avatar} name={builder.name} />
              <Byline as="h3" name={builder.name} project={name} />
            </div>
            <p className="ts-body">{line}</p>
            <div className={styles.since}>
              <div>
                {updates > 1 ? `${updates} updates` : "First update"}
                <span>{updates > 1 ? `Since ${month(opened)}` : month(latest)}</span>
              </div>
              <Activity monthly={monthly} />
            </div>
          </Link>
        ))}
      </Carousel>
    </section>
  );
}
