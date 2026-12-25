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
        .trim(),
    };
  });
}

export function PostMedia({ media }: { media: Media }) {
  const size = media.width && media.height
    ? { width: media.width, height: media.height, style: { aspectRatio: `${media.width} / ${media.height}` } }
    : {};
  return (
    <figure className={styles.media}>
      {media.video ? (
        <video controls playsInline preload="none" poster={media.src} aria-label={media.alt} {...size}>
          {/* QuickTime files are usually H.264 and play when offered without a type. */}
          <source src={`${media.src}?video`} {...(media.type === "video/quicktime" ? {} : { type: media.type })} />
        </video>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- a redirecting route, not a static asset
        <img src={media.src} alt={media.alt} loading="lazy" decoding="async" {...size} />
      )}
    </figure>
  );
}
