import type { CSSProperties } from "react";
import { BuilderImage } from "@/components/hifi/BuilderImage";
import { isMedia } from "@/lib/hifi/updateImages";
import type { IAttachment } from "@/lib/models/CompanyUpdate";
import styles from "./company.module.css";

export interface Media {
  src: string;
  video: boolean;
  type: string;
  width: number | null;
  height: number | null;
  alt: string;
}

// Discord's attachment links expire, so media goes through the site's signed-URL route.
export function postMedia(id: string, attachments: IAttachment[] = []): (Media | null)[] {
  return attachments.map((attachment, index) => {
    if (!isMedia(attachment)) return null;
    const type = attachment.content_type ?? "";
    return {
      src: `/api/hifi/update-image/${id}/${index}`,
      video: type.startsWith("video/"),
      type,
      width: attachment.width,
      height: attachment.height,
      alt: attachment.filename
        .replace(/\.[a-z\d]+$/i, "")
        .replace(/^\d{4}-\d{2}-\d{2}(?:_\d{2}-\d{2}-\d{2})?_?/, "")
        .replace(/[_]+/g, " ")
        .trim()
        // Names a phone or Discord gives say nothing about the picture.
        .replace(/^(image|img|screenshot|screen shot|unknown|untitled|video)?[\s\d().-]*$/i, type.startsWith("video/") ? "Video" : "Picture"),
    };
  });
}

/** Width over height, held to what a frame can show; a very long screenshot shows its top. */
const ratioOf = ({ width, height }: Media) =>
  width && height ? Math.min(Math.max(width / height, 0.5), 3) : 16 / 9;

/**
 * Rows of equal height that fill the post, like a photo page: a tall screenshot beside a short
 * video leaves no hole. One or two pictures get more room each than a long set.
 */
function rowsOf(media: Media[]) {
  const enough = media.length > 2 ? 2.2 : 1.3;
  const rows: Media[][] = [];
  let width = Infinity;
  for (const item of media) {
    if (width >= enough || rows.at(-1)!.length > 2) {
      rows.push([]);
      width = 0;
    }
    rows.at(-1)!.push(item);
    width += ratioOf(item);
  }
  return rows;
}

export function Gallery({ media }: { media: Media[] }) {
  return (
    <div className={styles.gallery}>
      {rowsOf(media).map((row) => (
        <div key={row[0].src} style={{ "--ratios": row.reduce((sum, item) => sum + ratioOf(item), 0) } as CSSProperties}>
          {row.map((item) => <PostMedia key={item.src} media={item} />)}
        </div>
      ))}
    </div>
  );
}

export function PostMedia({ media }: { media: Media }) {
  const size = media.width && media.height ? { width: media.width, height: media.height } : {};
  return (
    <figure className={styles.media} style={{ "--ratio": ratioOf(media) } as CSSProperties}>
      {media.video ? (
        <video controls playsInline preload="none" poster={media.src} aria-label={media.alt} {...size}>
          {/* QuickTime files are usually H.264 and play when offered without a type. */}
          <source src={`${media.src}?video`} {...(media.type === "video/quicktime" ? {} : { type: media.type })} />
        </video>
      ) : (
        <a href={media.src} target="_blank" rel="noopener noreferrer" aria-label={`Open image: ${media.alt}`}>
          <BuilderImage src={media.src} alt={media.alt} decoding="async" {...size} />
        </a>
      )}
    </figure>
  );
}
