import styles from "./Builders.module.css";

/** Who is building, and what. The project is left out when a builder goes by its name. */
export function Byline({ as: Name = "span", name, project }: { as?: "h3" | "span"; name: string; project: string }) {
  return (
    <div className={styles.who}>
      <Name className={`ts-card-title ${styles.author}`} data-long={name.length > 12 || undefined}>{name}</Name>
      {project !== name && <span className={styles.project}>{project}</span>}
    </div>
  );
}
