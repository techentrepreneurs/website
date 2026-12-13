import Image from "next/image";
import { StoryCarousel } from "./stories-carousel";
import styles from "./SuccessStories.module.css";

export type Story = {
  id: string;
  name: string;
  role: string;
  quote: string;
  avatarSrc: string;
};

export const STORIES: Story[] = [];

export function SuccessStories({ items = STORIES }: { items?: Story[] }) {
  if (!items.length) return null;

  return (
    <section className={styles.stories} aria-labelledby="stories-title">
      <header>
        <h2 id="stories-title" className="ts-h3">
          Success Stories
        </h2>
        <p className="ts-body">They built. It worked.</p>
      </header>
      <StoryCarousel>
        {items.map(({ id, name, role, quote, avatarSrc }) => (
          <figure key={id}>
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
      </StoryCarousel>
    </section>
  );
}
