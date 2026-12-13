import Image from "next/image";
import { showSamples } from "@/lib/hifi/samples";
import { Carousel } from "./Carousel";
import styles from "./SuccessStories.module.css";
import { Words } from "./motion/Words";

export type Story = {
  id: string;
  name: string;
  role: string;
  quote: string;
  avatarSrc: string;
};

const sampleStories: Story[] = [1, 2, 3].map((n) => ({
  id: `tariq-${n}`,
  name: "Tariq",
  role: "Founder of Collabify",
  quote: "Launched my beta here, got 70 testers in a weekend.",
  avatarSrc: "/hifi/stories/tariq.webp",
}));

const approvedStories: Story[] = [];
export const STORIES = approvedStories.length || !showSamples ? approvedStories : sampleStories;

export function SuccessStories({ items = STORIES }: { items?: Story[] }) {
  if (!items.length) return null;

  return (
    <section id="success-stories" className={styles.stories} aria-labelledby="stories-title">
      <header>
        <h2 id="stories-title" className="ts-h3" data-reveal="words">
          <Words text="Success Stories" />
        </h2>
        <p className="ts-body" data-reveal="lift" data-reveal-delay="200">They built. It worked.</p>
      </header>
      <Carousel label="story" focusable>
        {items.map(({ id, name, role, quote, avatarSrc }) => (
          <figure key={id} data-reveal="rise">
            <figcaption>
              <Image src={avatarSrc} alt="" width={50} height={51} unoptimized />
              <div>
                <p className="ts-card-title">{name}</p>
                <p className={styles.role}>{role}</p>
              </div>
            </figcaption>
            <blockquote className="ts-body">“{quote}”</blockquote>
          </figure>
        ))}
      </Carousel>
    </section>
  );
}
